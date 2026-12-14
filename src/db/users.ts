import { eq, sql } from 'drizzle-orm';
import { db, isCloudSqlConfigured } from './index.ts';
import {
  campaigns,
  contacts,
  roles,
  subscriptions,
  tenants,
  users,
  whatsappAccounts,
} from './schema.ts';

const DEFAULT_TENANT_SLUG = 'pulsewa-cloud-workspace';
const DEFAULT_ROLE_SLUG = 'business_admin';

export interface CloudSqlUserProfile {
  id: string;
  uid: string;
  email: string;
  fullName: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  roleSlug: string;
  planCode: string;
  dailyMessageQuota: number;
  contactCount: number;
  campaignCount: number;
  whatsappAccountCount: number;
}

const memoryUsers = new Map<string, CloudSqlUserProfile>();

export async function getOrCreateFirebaseUser(
  uid: string,
  email: string,
  fullName?: string,
): Promise<CloudSqlUserProfile> {
  if (!isCloudSqlConfigured()) {
    const safeName = (fullName?.trim() || email.split('@')[0] || 'Workspace Admin').slice(0, 120);
    const existing = memoryUsers.get(uid);
    const profile: CloudSqlUserProfile = existing
      ? { ...existing, email, fullName: safeName }
      : {
          id: uid,
          uid,
          email,
          fullName: safeName,
          tenantId: 'preview-tenant',
          tenantName: 'PulseWA Cloud Workspace',
          tenantSlug: DEFAULT_TENANT_SLUG,
          roleSlug: DEFAULT_ROLE_SLUG,
          planCode: 'scale',
          dailyMessageQuota: 50000,
          contactCount: 0,
          campaignCount: 0,
          whatsappAccountCount: 0,
        };
    memoryUsers.set(uid, profile);
    return profile;
  }

  try {
    const safeName = (fullName?.trim() || email.split('@')[0] || 'Workspace Admin').slice(0, 120);

    // Ensure default tenant exists atomically
    await db
      .insert(tenants)
      .values({
        name: 'PulseWA Cloud Workspace',
        slug: DEFAULT_TENANT_SLUG,
        status: 'active',
        timezone: 'Asia/Singapore',
        dailyMessageLimit: 50000,
      })
      .onConflictDoNothing({ target: tenants.slug });

    const [tenant] = await db
      .select()
      .from(tenants)
      .where(eq(tenants.slug, DEFAULT_TENANT_SLUG))
      .limit(1);

    if (!tenant) {
      throw new Error('Default tenant could not be resolved');
    }

    // Ensure subscription exists for tenant
    const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db
      .insert(subscriptions)
      .values({
        tenantId: tenant.id,
        planCode: 'scale',
        status: 'active',
        monthlyMessageQuota: 1500000,
        dailyMessageQuota: 50000,
        maxWhatsappNumbers: 10,
        maxAgents: 25,
        currentPeriodEnd: periodEnd,
      })
      .onConflictDoNothing({ target: subscriptions.tenantId });

    // Ensure business_admin role exists for tenant
    await db
      .insert(roles)
      .values({
        tenantId: tenant.id,
        name: 'Business Admin',
        slug: DEFAULT_ROLE_SLUG,
        description: 'Full tenant workspace administration',
        isSystem: false,
      })
      .onConflictDoNothing({ target: [roles.tenantId, roles.slug] });

    const [role] = await db
      .select()
      .from(roles)
      .where(eq(roles.tenantId, tenant.id))
      .limit(1);

    if (!role) {
      throw new Error('Default role could not be resolved');
    }

    // Atomic upsert keyed on Firebase Auth UID
    const [upsertedUser] = await db
      .insert(users)
      .values({
        uid,
        tenantId: tenant.id,
        roleId: role.id,
        email,
        fullName: safeName,
        passwordHash: 'firebase_oauth',
        isActive: true,
        lastLoginAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          fullName: safeName,
          lastLoginAt: new Date(),
          updatedAt: new Date(),
        },
      })
      .returning();

    return getCloudSqlAccountProfile(upsertedUser.uid ?? uid);
  } catch (error) {
    console.error('Cloud SQL user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getCloudSqlAccountProfile(uid: string): Promise<CloudSqlUserProfile> {
  if (!isCloudSqlConfigured()) {
    const existing = memoryUsers.get(uid);
    if (existing) return existing;
    throw new Error('Authenticated user record not found');
  }
  try {
    const rows = await db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        fullName: users.fullName,
        tenantId: tenants.id,
        tenantName: tenants.name,
        tenantSlug: tenants.slug,
        roleSlug: roles.slug,
      })
      .from(users)
      .innerJoin(tenants, eq(users.tenantId, tenants.id))
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.uid, uid))
      .limit(1);

    const row = rows[0];
    if (!row) {
      throw new Error('Authenticated user record not found');
    }

    const [sub] = await db
      .select({
        planCode: subscriptions.planCode,
        dailyMessageQuota: subscriptions.dailyMessageQuota,
      })
      .from(subscriptions)
      .where(eq(subscriptions.tenantId, row.tenantId))
      .limit(1);

    const [contactAgg] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(contacts)
      .where(eq(contacts.tenantId, row.tenantId));

    const [campaignAgg] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(campaigns)
      .where(eq(campaigns.tenantId, row.tenantId));

    const [wabaAgg] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(whatsappAccounts)
      .where(eq(whatsappAccounts.tenantId, row.tenantId));

    return {
      id: row.id,
      uid: row.uid ?? uid,
      email: row.email,
      fullName: row.fullName,
      tenantId: row.tenantId,
      tenantName: row.tenantName,
      tenantSlug: row.tenantSlug,
      roleSlug: row.roleSlug,
      planCode: sub?.planCode ?? 'scale',
      dailyMessageQuota: sub?.dailyMessageQuota ?? 50000,
      contactCount: contactAgg?.count ?? 0,
      campaignCount: campaignAgg?.count ?? 0,
      whatsappAccountCount: wabaAgg?.count ?? 0,
    };
  } catch (error) {
    console.error('Cloud SQL profile lookup failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listCloudSqlContactsForUid(uid: string) {
  if (!isCloudSqlConfigured()) {
    return [];
  }
  try {
    return await db
      .select({
        id: contacts.id,
        phoneE164: contacts.phoneE164,
        fullName: contacts.fullName,
        email: contacts.email,
        consentStatus: contacts.consentStatus,
        consentSource: contacts.consentSource,
        createdAt: contacts.createdAt,
      })
      .from(contacts)
      .innerJoin(users, eq(contacts.tenantId, users.tenantId))
      .where(eq(users.uid, uid))
      .limit(100);
  } catch (error) {
    console.error('Cloud SQL contacts list failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createCloudSqlContactForUid(
  uid: string,
  input: {
    phoneE164: string;
    fullName: string;
    email?: string | null;
    consentStatus?: 'pending' | 'opted_in' | 'opted_out';
    consentSource?: string | null;
  },
) {
  if (!isCloudSqlConfigured()) {
    return {
      id: `preview-${Date.now()}`,
      tenantId: 'preview-tenant',
      phoneE164: input.phoneE164,
      fullName: input.fullName,
      email: input.email ?? null,
      consentStatus: input.consentStatus ?? 'pending',
      consentSource: input.consentSource ?? null,
      consentDate: input.consentStatus === 'opted_in' ? new Date() : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
  try {
    const [userRow] = await db
      .select({ tenantId: users.tenantId })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (!userRow) {
      throw new Error('Authenticated user tenant not found');
    }

    const [created] = await db
      .insert(contacts)
      .values({
        tenantId: userRow.tenantId,
        phoneE164: input.phoneE164,
        fullName: input.fullName,
        email: input.email ?? null,
        consentStatus: input.consentStatus ?? 'pending',
        consentSource: input.consentSource ?? null,
        consentDate: input.consentStatus === 'opted_in' ? new Date() : null,
      })
      .onConflictDoUpdate({
        target: [contacts.tenantId, contacts.phoneE164],
        set: {
          fullName: input.fullName,
          email: input.email ?? null,
          updatedAt: new Date(),
        },
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Cloud SQL contact upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
