import type { Database } from '../../database/connection.ts';
import { ForbiddenError, NotFoundError, ValidationError } from '../../middleware/errorHandler.ts';
import type { WhatsAppService } from '../whatsapp/whatsapp.service.ts';

export interface BusinessHoursConfig {
  days: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  start: string; // "09:00"
  end: string; // "18:00"
}

export interface ChatbotNodeRow {
  id: string;
  tenant_id: string;
  flow_id: string;
  node_key: string;
  node_type:
    | 'trigger_keyword'
    | 'welcome'
    | 'message_text'
    | 'interactive_buttons'
    | 'interactive_list'
    | 'condition'
    | 'business_hours'
    | 'human_handover'
    | 'opt_out'
    | 'fallback'
    | 'template_message';
  label: string;
  config: Record<string, unknown>;
  next_node_key: string | null;
  position_x: number;
  position_y: number;
}

export interface ChatbotFlowRow {
  id: string;
  tenant_id: string;
  whatsapp_number_id: string | null;
  name: string;
  description: string;
  is_active: boolean;
  timezone: string;
  business_hours: BusinessHoursConfig;
  max_hops_per_turn: number;
}

export interface InboundTurnInput {
  conversationId: string;
  whatsappNumberId: string;
  contactId: string;
  phoneE164: string;
  messageText: string;
  triggerMessageId?: string;
  now?: Date;
}

export interface ChatbotExecutionResult {
  outcome:
    | 'responded'
    | 'handover'
    | 'opted_out'
    | 'fallback'
    | 'paused_for_agent'
    | 'window_template_required'
    | 'loop_prevented'
    | 'error';
  matchedRule: string | null;
  visitedNodes: string[];
  replyText?: string;
  providerMessageId?: string;
}

const DEFAULT_OPT_OUT_KEYWORDS = new Set(['stop', 'unsubscribe', 'cancel', 'optout', 'opt out']);

export function isWithinBusinessHours(
  config: BusinessHoursConfig,
  timezone: string,
  now: Date = new Date(),
): boolean {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

    const dayMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const dayNum = dayMap[weekdayStr] ?? now.getUTCDay();
    if (!config.days.includes(dayNum)) return false;

    const [startH, startM] = config.start.split(':').map(Number);
    const [endH, endM] = config.end.split(':').map(Number);
    const currentMin = hour * 60 + minute;
    const startMin = startH * 60 + startM;
    const endMin = endH * 60 + endM;
    return currentMin >= startMin && currentMin < endMin;
  } catch {
    return true;
  }
}

export class ChatbotService {
  constructor(
    private readonly db: Database,
    private readonly whatsappService: WhatsAppService,
  ) {}

  async listFlows(tenantId: string): Promise<Array<ChatbotFlowRow & { nodes: ChatbotNodeRow[] }>> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const flowsRes = await tx.query<ChatbotFlowRow>(
        `SELECT id, tenant_id, whatsapp_number_id, name, description, is_active,
                timezone, business_hours, max_hops_per_turn
         FROM chatbot_flows
         ORDER BY created_at DESC`,
      );
      const nodesRes = await tx.query<ChatbotNodeRow>(
        `SELECT id, tenant_id, flow_id, node_key, node_type, label, config,
                next_node_key, position_x, position_y
         FROM chatbot_nodes
         ORDER BY position_y ASC, position_x ASC`,
      );

      return flowsRes.rows.map((flow) => ({
        ...flow,
        nodes: nodesRes.rows.filter((n) => n.flow_id === flow.id),
      }));
    });
  }

  async saveFlowNodes(
    tenantId: string,
    flowId: string,
    nodes: Array<{
      nodeKey: string;
      nodeType: ChatbotNodeRow['node_type'];
      label: string;
      config: Record<string, unknown>;
      nextNodeKey?: string | null;
      positionX: number;
      positionY: number;
    }>,
  ): Promise<ChatbotNodeRow[]> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const flowRes = await tx.query<{ id: string }>(
        'SELECT id FROM chatbot_flows WHERE id = $1',
        [flowId],
      );
      if (flowRes.rows.length === 0) {
        throw new NotFoundError('Chatbot flow not found');
      }

      await tx.query('DELETE FROM chatbot_nodes WHERE flow_id = $1', [flowId]);

      for (const n of nodes) {
        await tx.query(
          `INSERT INTO chatbot_nodes (
             tenant_id, flow_id, node_key, node_type, label, config,
             next_node_key, position_x, position_y
           ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9)`,
          [
            tenantId,
            flowId,
            n.nodeKey,
            n.nodeType,
            n.label,
            JSON.stringify(n.config),
            n.nextNodeKey ?? null,
            n.positionX,
            n.positionY,
          ],
        );
      }

      const updated = await tx.query<ChatbotNodeRow>(
        `SELECT id, tenant_id, flow_id, node_key, node_type, label, config,
                next_node_key, position_x, position_y
         FROM chatbot_nodes WHERE flow_id = $1
         ORDER BY position_y ASC, position_x ASC`,
        [flowId],
      );
      return updated.rows;
    });
  }

  async listConversations(tenantId: string): Promise<Array<Record<string, unknown>>> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const convRes = await tx.query<Record<string, unknown>>(
        `SELECT c.id, c.whatsapp_number_id, c.contact_id, c.assigned_agent_id, c.status,
                c.automation_paused, c.last_inbound_at::text AS last_inbound_at,
                c.customer_service_window_expires_at::text AS customer_service_window_expires_at,
                c.last_message_preview, c.updated_at::text AS updated_at,
                ct.full_name AS contact_name, ct.phone_e164 AS contact_phone,
                ct.consent_status AS contact_consent
         FROM chat_conversations c
         INNER JOIN contacts ct ON ct.id = c.contact_id
         ORDER BY c.updated_at DESC`,
      );
      return convRes.rows;
    });
  }

  async getConversationMessages(
    tenantId: string,
    conversationId: string,
  ): Promise<Array<Record<string, unknown>>> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<Record<string, unknown>>(
        `SELECT id, sender_type, sender_user_id, provider_message_id, message_type, body,
                metadata, created_at::text AS created_at
         FROM chat_messages
         WHERE conversation_id = $1
         ORDER BY created_at ASC`,
        [conversationId],
      );
      return res.rows;
    });
  }

  async listExecutions(tenantId: string, limit = 50): Promise<Array<Record<string, unknown>>> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<Record<string, unknown>>(
        `SELECT e.id, e.flow_id, f.name AS flow_name, e.conversation_id,
                e.matched_rule, e.visited_nodes, e.outcome, e.error_message,
                e.created_at::text AS created_at
         FROM chatbot_executions e
         INNER JOIN chatbot_flows f ON f.id = e.flow_id
         ORDER BY e.created_at DESC
         LIMIT $1`,
        [limit],
      );
      return res.rows;
    });
  }

  async setAutomationPaused(
    tenantId: string,
    conversationId: string,
    paused: boolean,
    agentUserId?: string | null,
  ): Promise<Record<string, unknown>> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<Record<string, unknown>>(
        `UPDATE chat_conversations
         SET automation_paused = $2,
             assigned_agent_id = CASE WHEN $2 THEN COALESCE($3::uuid, assigned_agent_id) ELSE assigned_agent_id END,
             status = CASE WHEN $2 THEN 'pending_agent' ELSE 'open' END,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, status, automation_paused, assigned_agent_id`,
        [conversationId, paused, agentUserId ?? null],
      );
      if (!res.rows[0]) {
        throw new NotFoundError('Conversation not found');
      }
      return res.rows[0];
    });
  }

  /**
   * Sends a human agent reply. Enforces WhatsApp 24-hour customer service window:
   * - Inside 24h window: sends free-form text and automatically pauses bot automation.
   * - Outside 24h window: requires an approved templateId.
   */
  async sendAgentReply(
    tenantId: string,
    agentUserId: string,
    conversationId: string,
    params: { text?: string; templateId?: string; templateVariables?: string[]; now?: Date },
  ): Promise<{ providerMessageId: string; windowOpen: boolean }> {
    const now = params.now ?? new Date();
    const conv = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<{
        id: string;
        whatsapp_number_id: string;
        contact_id: string;
        phone_e164: string;
        customer_service_window_expires_at: string | null;
      }>(
        `SELECT c.id, c.whatsapp_number_id, c.contact_id, ct.phone_e164,
                c.customer_service_window_expires_at::text AS customer_service_window_expires_at
         FROM chat_conversations c
         INNER JOIN contacts ct ON ct.id = c.contact_id
         WHERE c.id = $1`,
        [conversationId],
      );
      return res.rows[0];
    });
    if (!conv) {
      throw new NotFoundError('Conversation not found');
    }

    const windowExpires = conv.customer_service_window_expires_at
      ? new Date(conv.customer_service_window_expires_at)
      : null;
    const windowOpen = Boolean(windowExpires && windowExpires.getTime() > now.getTime());

    let providerMessageId: string;
    let bodyText: string;
    let messageType: 'text' | 'template' = 'text';

    if (!windowOpen) {
      if (!params.templateId) {
        throw new ForbiddenError(
          'WhatsApp 24-hour customer service window has expired. An APPROVED template is required to re-engage this customer.',
        );
      }
      messageType = 'template';
      const sent = await this.whatsappService.sendTemplateMessage(tenantId, {
        whatsappNumberId: conv.whatsapp_number_id,
        recipientPhone: conv.phone_e164,
        templateId: params.templateId,
        bodyParameters: params.templateVariables,
        contactId: conv.contact_id,
      });
      providerMessageId = sent.providerMessageId;
      bodyText = `[Approved Template] ${(params.templateVariables ?? []).join(' ')}`.trim();
    } else {
      if (!params.text || !params.text.trim()) {
        throw new ValidationError('Reply message text is required');
      }
      bodyText = params.text.trim();
      const sent = await this.whatsappService.sendSessionMessage(tenantId, {
        whatsappNumberId: conv.whatsapp_number_id,
        recipientPhone: conv.phone_e164,
        text: bodyText,
        contactId: conv.contact_id,
      });
      providerMessageId = sent.providerMessageId;
    }

    await this.db.withTenantTransaction(tenantId, async (tx) => {
      await tx.query(
        `UPDATE chat_conversations
         SET automation_paused = TRUE, assigned_agent_id = $2, status = 'open',
             last_message_preview = $3, updated_at = NOW()
         WHERE id = $1`,
        [conversationId, agentUserId, bodyText.slice(0, 140)],
      );
      await tx.query(
        `INSERT INTO chat_messages (tenant_id, conversation_id, sender_type, sender_user_id, provider_message_id, message_type, body)
         VALUES ($1, $2, 'agent', $3, $4, $5, $6)`,
        [tenantId, conversationId, agentUserId, providerMessageId, messageType, bodyText],
      );
    });

    return { providerMessageId, windowOpen };
  }

  /**
   * Core webhook-triggered chatbot automation engine:
   * - Handles STOP/UNSUBSCRIBE opt-outs immediately
   * - Respects human agent takeover (`automation_paused`)
   * - Enforces 24h WhatsApp customer service window
   * - Evaluates keyword rules, conditional branches, and business hours
   * - Guards against infinite loops via visited-node cycle detection and max hop limits
   */
  async handleInboundMessage(
    tenantId: string,
    input: InboundTurnInput,
  ): Promise<ChatbotExecutionResult> {
    const now = input.now ?? new Date();
    const normalizedText = input.messageText.trim().toLowerCase();

    const context = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const convRes = await tx.query<{
        id: string;
        automation_paused: boolean;
        customer_service_window_expires_at: string | null;
      }>(
        `SELECT id, automation_paused,
                customer_service_window_expires_at::text AS customer_service_window_expires_at
         FROM chat_conversations WHERE id = $1`,
        [input.conversationId],
      );
      const flowRes = await tx.query<ChatbotFlowRow>(
        `SELECT id, tenant_id, whatsapp_number_id, name, description, is_active,
                timezone, business_hours, max_hops_per_turn
         FROM chatbot_flows
         WHERE is_active = TRUE
           AND (whatsapp_number_id = $1 OR whatsapp_number_id IS NULL)
         ORDER BY whatsapp_number_id NULLS LAST
         LIMIT 1`,
        [input.whatsappNumberId],
      );
      const flow = flowRes.rows[0];
      const nodesRes = flow
        ? await tx.query<ChatbotNodeRow>(
            `SELECT id, tenant_id, flow_id, node_key, node_type, label, config,
                    next_node_key, position_x, position_y
             FROM chatbot_nodes WHERE flow_id = $1`,
            [flow.id],
          )
        : { rows: [] as ChatbotNodeRow[] };

      return { conversation: convRes.rows[0], flow, nodes: nodesRes.rows };
    });

    if (!context.conversation || !context.flow) {
      return { outcome: 'error', matchedRule: null, visitedNodes: [] };
    }

    const { conversation, flow, nodes } = context;
    const nodeByKey = new Map(nodes.map((n) => [n.node_key, n]));

    // 1. Always process customer opt-out keywords FIRST (even if human agent paused automation)
    const optOutNode = nodes.find((n) => n.node_type === 'opt_out');
    const optOutKeywords = new Set<string>([
      ...DEFAULT_OPT_OUT_KEYWORDS,
      ...(((optOutNode?.config.keywords as string[] | undefined) ?? []).map((k) => k.toLowerCase())),
    ]);
    if (optOutKeywords.has(normalizedText)) {
      const replyText = String(
        optOutNode?.config.reply ?? 'You have been unsubscribed from automated WhatsApp messages.',
      );
      await this.db.withTenantTransaction(tenantId, async (tx) => {
        await tx.query(
          `INSERT INTO opt_outs (tenant_id, contact_id, phone_e164, reason, source)
           VALUES ($1, $2, $3, $4, 'whatsapp_inbound')
           ON CONFLICT (tenant_id, phone_e164) DO NOTHING`,
          [tenantId, input.contactId, input.phoneE164, `Customer sent '${input.messageText.trim()}'`],
        );
        await tx.query(
          `UPDATE contacts SET consent_status = 'opted_out', updated_at = NOW() WHERE id = $1`,
          [input.contactId],
        );
        await tx.query(
          `INSERT INTO chat_messages (tenant_id, conversation_id, sender_type, message_type, body)
           VALUES ($1, $2, 'bot', 'text', $3)`,
          [tenantId, input.conversationId, replyText],
        );
        await tx.query(
          `INSERT INTO chatbot_executions (tenant_id, flow_id, conversation_id, trigger_message_id, matched_rule, visited_nodes, outcome)
           VALUES ($1, $2, $3, $4, 'opt_out', $5::jsonb, 'opted_out')`,
          [
            tenantId,
            flow.id,
            input.conversationId,
            input.triggerMessageId ?? null,
            JSON.stringify([optOutNode?.node_key ?? 'opt_out']),
          ],
        );
      });

      const sent = await this.whatsappService.sendSessionMessage(tenantId, {
        whatsappNumberId: input.whatsappNumberId,
        recipientPhone: input.phoneE164,
        text: replyText,
        contactId: input.contactId,
      });

      return {
        outcome: 'opted_out',
        matchedRule: optOutNode?.node_key ?? 'opt_out',
        visitedNodes: [optOutNode?.node_key ?? 'opt_out'],
        replyText,
        providerMessageId: sent.providerMessageId,
      };
    }

    // 2. Respect human agent handover pause
    if (conversation.automation_paused) {
      await this.logExecution(tenantId, flow.id, input.conversationId, input.triggerMessageId, null, [], 'paused_for_agent');
      return { outcome: 'paused_for_agent', matchedRule: null, visitedNodes: [] };
    }

    // 3. Enforce WhatsApp 24-hour customer service window
    const windowExpires = conversation.customer_service_window_expires_at
      ? new Date(conversation.customer_service_window_expires_at)
      : null;
    const windowOpen = Boolean(windowExpires && windowExpires.getTime() > now.getTime());

    // 4. Match entry rule node by keywords (or fallback)
    let entryNode = nodes.find((n) => {
      if (n.node_type === 'opt_out' || n.node_type === 'fallback') return false;
      const keywords = (n.config.keywords as string[] | undefined) ?? [];
      return keywords.some((kw) => {
        const cleanKw = kw.toLowerCase().trim();
        return normalizedText === cleanKw || normalizedText.includes(cleanKw);
      });
    });

    let matchedFallback = false;
    if (!entryNode) {
      entryNode = nodes.find((n) => n.node_type === 'fallback');
      matchedFallback = true;
    }

    if (!entryNode) {
      return { outcome: 'error', matchedRule: null, visitedNodes: [] };
    }

    // 5. Traverse graph with strict cycle detection & max_hops_per_turn loop prevention
    const visited = new Set<string>();
    const visitedOrder: string[] = [];
    let current: ChatbotNodeRow | undefined = entryNode;
    let finalNode: ChatbotNodeRow | undefined;

    while (current) {
      if (visited.has(current.node_key) || visitedOrder.length >= flow.max_hops_per_turn) {
        await this.logExecution(
          tenantId,
          flow.id,
          input.conversationId,
          input.triggerMessageId,
          entryNode.node_key,
          visitedOrder,
          'loop_prevented',
          `Detected cycle or exceeded max_hops_per_turn (${flow.max_hops_per_turn}) at node '${current.node_key}'`,
        );
        return {
          outcome: 'loop_prevented',
          matchedRule: entryNode.node_key,
          visitedNodes: visitedOrder,
        };
      }

      visited.add(current.node_key);
      visitedOrder.push(current.node_key);

      if (current.node_type === 'business_hours') {
        const inside = isWithinBusinessHours(flow.business_hours, flow.timezone, now);
        const nextKey: string = inside
          ? String(current.config.insideHoursNode ?? current.next_node_key ?? '')
          : String(current.config.outsideHoursNode ?? '');
        current = nextKey ? nodeByKey.get(nextKey) : undefined;
        continue;
      }

      if (current.node_type === 'condition') {
        const containsVal = String(current.config.contains ?? '').toLowerCase();
        const matches = containsVal.length > 0 && normalizedText.includes(containsVal);
        const nextKey: string = matches
          ? String(current.config.trueNode ?? current.next_node_key ?? '')
          : String(current.config.falseNode ?? '');
        current = nextKey ? nodeByKey.get(nextKey) : undefined;
        continue;
      }

      if (current.node_type === 'trigger_keyword') {
        current = current.next_node_key ? nodeByKey.get(current.next_node_key) : undefined;
        continue;
      }

      // Terminal action node (welcome, message_text, interactive_buttons, interactive_list, human_handover, fallback, template_message)
      finalNode = current;
      if (current.next_node_key && nodeByKey.has(current.next_node_key)) {
        // Only follow next_node_key if this node has no reply (chaining), or test cycles explicitly
        if (!current.config.reply && !current.config.templateId) {
          current = nodeByKey.get(current.next_node_key);
          continue;
        }
      }
      break;
    }

    if (!finalNode) {
      await this.logExecution(tenantId, flow.id, input.conversationId, input.triggerMessageId, entryNode.node_key, visitedOrder, 'error', 'Flow terminated without an action node');
      return { outcome: 'error', matchedRule: entryNode.node_key, visitedNodes: visitedOrder };
    }

    // 6. Enforce 24h Customer Service Window before dispatching reply
    if (!windowOpen) {
      const templateId = finalNode.config.templateId as string | undefined;
      if (!templateId) {
        await this.logExecution(
          tenantId,
          flow.id,
          input.conversationId,
          input.triggerMessageId,
          finalNode.node_key,
          visitedOrder,
          'window_template_required',
          'Outside 24h customer service window; approved template required',
        );
        return {
          outcome: 'window_template_required',
          matchedRule: finalNode.node_key,
          visitedNodes: visitedOrder,
        };
      }
      const sent = await this.whatsappService.sendTemplateMessage(tenantId, {
        whatsappNumberId: input.whatsappNumberId,
        recipientPhone: input.phoneE164,
        templateId,
        contactId: input.contactId,
      });
      await this.logExecution(tenantId, flow.id, input.conversationId, input.triggerMessageId, finalNode.node_key, visitedOrder, 'responded');
      return {
        outcome: 'responded',
        matchedRule: finalNode.node_key,
        visitedNodes: visitedOrder,
        replyText: `[Template ${templateId}]`,
        providerMessageId: sent.providerMessageId,
      };
    }

    // 7. Dispatch reply inside 24h window & persist conversation updates
    const replyText = String(finalNode.config.reply ?? 'Thank you for your message.');
    const buttons = finalNode.config.buttons as Array<{ id: string; title: string }> | undefined;
    const listSections = finalNode.config.sections as
      | Array<{ title: string; rows: Array<{ id: string; title: string; description?: string }> }>
      | undefined;

    const sent = await this.whatsappService.sendSessionMessage(tenantId, {
      whatsappNumberId: input.whatsappNumberId,
      recipientPhone: input.phoneE164,
      text: replyText,
      buttons,
      listSections,
      contactId: input.contactId,
    });

    const isHandover = finalNode.node_type === 'human_handover';
    const outcome = isHandover ? 'handover' : matchedFallback ? 'fallback' : 'responded';

    await this.db.withTenantTransaction(tenantId, async (tx) => {
      if (isHandover) {
        await tx.query(
          `UPDATE chat_conversations
           SET automation_paused = TRUE,
               status = 'pending_agent',
               assigned_agent_id = COALESCE($2::uuid, assigned_agent_id),
               last_message_preview = $3,
               updated_at = NOW()
           WHERE id = $1`,
          [
            input.conversationId,
            (finalNode.config.assignAgentId as string | undefined) ?? null,
            replyText.slice(0, 140),
          ],
        );
      } else {
        await tx.query(
          `UPDATE chat_conversations
           SET last_message_preview = $2, updated_at = NOW()
           WHERE id = $1`,
          [input.conversationId, replyText.slice(0, 140)],
        );
      }

      await tx.query(
        `INSERT INTO chat_messages (tenant_id, conversation_id, sender_type, provider_message_id, message_type, body, metadata)
         VALUES ($1, $2, 'bot', $3, $4, $5, $6::jsonb)`,
        [
          tenantId,
          input.conversationId,
          sent.providerMessageId,
          buttons || listSections ? 'interactive' : 'text',
          replyText,
          JSON.stringify({ nodeKey: finalNode.node_key, buttons, listSections }),
        ],
      );

      await tx.query(
        `INSERT INTO usage_records (tenant_id, usage_date, metric_type, quantity)
         VALUES ($1, CURRENT_DATE, 'chatbot_turns', 1)
         ON CONFLICT (tenant_id, usage_date, metric_type)
         DO UPDATE SET quantity = usage_records.quantity + 1, updated_at = NOW()`,
        [tenantId],
      );
    });

    await this.logExecution(
      tenantId,
      flow.id,
      input.conversationId,
      input.triggerMessageId,
      finalNode.node_key,
      visitedOrder,
      outcome,
    );

    return {
      outcome,
      matchedRule: finalNode.node_key,
      visitedNodes: visitedOrder,
      replyText,
      providerMessageId: sent.providerMessageId,
    };
  }

  private async logExecution(
    tenantId: string,
    flowId: string,
    conversationId: string,
    triggerMessageId: string | undefined,
    matchedRule: string | null,
    visitedNodes: string[],
    outcome: ChatbotExecutionResult['outcome'],
    errorMessage?: string,
  ): Promise<void> {
    await this.db.withTenantTransaction(tenantId, async (tx) => {
      await tx.query(
        `INSERT INTO chatbot_executions (
           tenant_id, flow_id, conversation_id, trigger_message_id,
           matched_rule, visited_nodes, outcome, error_message
         ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)`,
        [
          tenantId,
          flowId,
          conversationId,
          triggerMessageId ?? null,
          matchedRule,
          JSON.stringify(visitedNodes),
          outcome,
          errorMessage ?? null,
        ],
      );
    });
  }
}
