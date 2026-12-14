import crypto from 'node:crypto';
import { desc, eq } from 'drizzle-orm';
import { db, isCloudSqlConfigured } from './index.ts';
import { csrSponsorshipRegistrations } from './schema.ts';

export const CSR_SPONSORSHIP_CATEGORIES = [
  'Education & Scholarships',
  'Skill Development',
  'Women Empowerment',
  'Science & Innovation',
  'Teacher Development',
  'Community Welfare',
  'Other',
] as const;

export type CsrSponsorshipCategory = (typeof CSR_SPONSORSHIP_CATEGORIES)[number];

export const CSR_SPONSORSHIP_STATUSES = [
  'New',
  'Under Review',
  'Contacted',
  'Approved',
  'Rejected',
] as const;

export type CsrSponsorshipStatus = (typeof CSR_SPONSORSHIP_STATUSES)[number];

export interface CreateCsrSponsorshipInput {
  organizationName: string;
  contactPerson: string;
  designation: string;
  mobileNumber: string;
  emailAddress: string;
  organizationAddress: string;
  sponsorshipCategory: CsrSponsorshipCategory;
  contributionAmountInr: number;
  sponsorshipProposal: string;
  idempotencyKey?: string | null;
  submittedByUid?: string | null;
}

export interface CsrSponsorshipReceipt {
  id: string;
  referenceCode: string;
  organizationName: string;
  sponsorshipCategory: string;
  contributionAmountInr: number;
  status: CsrSponsorshipStatus;
  createdAt: string;
}

export interface CsrSponsorshipAdminRecord {
  id: string;
  referenceCode: string;
  organizationName: string;
  contactPerson: string;
  designation: string;
  mobileNumber: string;
  emailAddress: string;
  organizationAddress: string;
  sponsorshipCategory: string;
  contributionAmountInr: number;
  sponsorshipProposal: string;
  status: CsrSponsorshipStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface MemoryCsrRecord extends CsrSponsorshipAdminRecord {
  idempotencyKey: string | null;
}

// MOCKED — in-memory fallback used when Cloud SQL env vars are not configured
const memoryCsrRecords: MemoryCsrRecord[] = [];

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `GLF-CSR-${year}-${suffix}`;
}

function toReceipt(
  row: typeof csrSponsorshipRegistrations.$inferSelect,
): CsrSponsorshipReceipt {
  return {
    id: row.id,
    referenceCode: row.referenceCode,
    organizationName: row.organizationName,
    sponsorshipCategory: row.sponsorshipCategory,
    contributionAmountInr: Number(row.contributionAmountInr),
    status: (CSR_SPONSORSHIP_STATUSES.includes(row.status as CsrSponsorshipStatus)
      ? row.status
      : 'New') as CsrSponsorshipStatus,
    createdAt: row.createdAt.toISOString(),
  };
}

function toAdminRecord(
  row: typeof csrSponsorshipRegistrations.$inferSelect,
): CsrSponsorshipAdminRecord {
  return {
    id: row.id,
    referenceCode: row.referenceCode,
    organizationName: row.organizationName,
    contactPerson: row.contactPerson,
    designation: row.designation,
    mobileNumber: row.mobileNumber,
    emailAddress: row.emailAddress,
    organizationAddress: row.organizationAddress,
    sponsorshipCategory: row.sponsorshipCategory,
    contributionAmountInr: Number(row.contributionAmountInr),
    sponsorshipProposal: row.sponsorshipProposal,
    status: (CSR_SPONSORSHIP_STATUSES.includes(row.status as CsrSponsorshipStatus)
      ? row.status
      : 'New') as CsrSponsorshipStatus,
    adminNotes: row.adminNotes ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Inserts a validated CSR Sponsorship Registration into Cloud SQL PostgreSQL
 * (or an in-memory fallback when Cloud SQL is not configured).
 * Enforces idempotency via idempotency_key so retries or double-clicks never
 * create duplicate records.
 */
export async function createCsrSponsorshipRegistration(
  input: CreateCsrSponsorshipInput,
): Promise<{ duplicate: boolean; registration: CsrSponsorshipReceipt }> {
  const cleanIdempotencyKey = input.idempotencyKey?.trim() || null;

  if (!isCloudSqlConfigured()) {
    if (cleanIdempotencyKey) {
      const existing = memoryCsrRecords.find((r) => r.idempotencyKey === cleanIdempotencyKey);
      if (existing) {
        return {
          duplicate: true,
          registration: {
            id: existing.id,
            referenceCode: existing.referenceCode,
            organizationName: existing.organizationName,
            sponsorshipCategory: existing.sponsorshipCategory,
            contributionAmountInr: existing.contributionAmountInr,
            status: existing.status,
            createdAt: existing.createdAt,
          },
        };
      }
    }
    const nowIso = new Date().toISOString();
    const created: MemoryCsrRecord = {
      id: crypto.randomUUID(),
      referenceCode: generateReferenceCode(),
      organizationName: input.organizationName.trim(),
      contactPerson: input.contactPerson.trim(),
      designation: input.designation.trim(),
      mobileNumber: input.mobileNumber.trim(),
      emailAddress: input.emailAddress.trim().toLowerCase(),
      organizationAddress: input.organizationAddress.trim(),
      sponsorshipCategory: input.sponsorshipCategory,
      contributionAmountInr: Math.round(input.contributionAmountInr),
      sponsorshipProposal: input.sponsorshipProposal.trim(),
      status: 'New',
      adminNotes: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      idempotencyKey: cleanIdempotencyKey,
    };
    memoryCsrRecords.unshift(created);
    return {
      duplicate: false,
      registration: {
        id: created.id,
        referenceCode: created.referenceCode,
        organizationName: created.organizationName,
        sponsorshipCategory: created.sponsorshipCategory,
        contributionAmountInr: created.contributionAmountInr,
        status: created.status,
        createdAt: created.createdAt,
      },
    };
  }

  if (cleanIdempotencyKey) {
    const existing = await db
      .select()
      .from(csrSponsorshipRegistrations)
      .where(eq(csrSponsorshipRegistrations.idempotencyKey, cleanIdempotencyKey))
      .limit(1);

    if (existing[0]) {
      return {
        duplicate: true,
        registration: toReceipt(existing[0]),
      };
    }
  }

  const [inserted] = await db
    .insert(csrSponsorshipRegistrations)
    .values({
      referenceCode: generateReferenceCode(),
      organizationName: input.organizationName.trim(),
      contactPerson: input.contactPerson.trim(),
      designation: input.designation.trim(),
      mobileNumber: input.mobileNumber.trim(),
      emailAddress: input.emailAddress.trim().toLowerCase(),
      organizationAddress: input.organizationAddress.trim(),
      sponsorshipCategory: input.sponsorshipCategory,
      contributionAmountInr: Math.round(input.contributionAmountInr),
      sponsorshipProposal: input.sponsorshipProposal.trim(),
      status: 'New',
      idempotencyKey: cleanIdempotencyKey,
      submittedByUid: input.submittedByUid ?? null,
    })
    .onConflictDoNothing({
      target: csrSponsorshipRegistrations.idempotencyKey,
    })
    .returning();

  if (inserted) {
    return {
      duplicate: false,
      registration: toReceipt(inserted),
    };
  }

  // Handle race condition where duplicate idempotency key landed concurrently
  if (cleanIdempotencyKey) {
    const [existing] = await db
      .select()
      .from(csrSponsorshipRegistrations)
      .where(eq(csrSponsorshipRegistrations.idempotencyKey, cleanIdempotencyKey))
      .limit(1);

    if (existing) {
      return {
        duplicate: true,
        registration: toReceipt(existing),
      };
    }
  }

  throw new Error('Unable to persist CSR sponsorship registration.');
}

/**
 * Lists CSR Sponsorship Registrations for authorized administrators only.
 */
export async function listCsrSponsorshipRegistrations(
  statusFilter?: CsrSponsorshipStatus,
  limit = 200,
): Promise<CsrSponsorshipAdminRecord[]> {
  const safeLimit = Math.min(500, Math.max(1, limit));

  if (!isCloudSqlConfigured()) {
    const filtered = statusFilter
      ? memoryCsrRecords.filter((r) => r.status === statusFilter)
      : memoryCsrRecords;
    return filtered.slice(0, safeLimit).map(({ idempotencyKey: _k, ...rest }) => rest);
  }

  const query = statusFilter
    ? db
        .select()
        .from(csrSponsorshipRegistrations)
        .where(eq(csrSponsorshipRegistrations.status, statusFilter))
        .orderBy(desc(csrSponsorshipRegistrations.createdAt))
        .limit(safeLimit)
    : db
        .select()
        .from(csrSponsorshipRegistrations)
        .orderBy(desc(csrSponsorshipRegistrations.createdAt))
        .limit(safeLimit);

  const rows = await query;
  return rows.map(toAdminRecord);
}

/**
 * Updates the review status (and optional notes) of a CSR sponsorship submission.
 */
export async function updateCsrSponsorshipStatus(
  id: string,
  status: CsrSponsorshipStatus,
  adminNotes?: string | null,
): Promise<CsrSponsorshipAdminRecord | null> {
  if (!isCloudSqlConfigured()) {
    const target = memoryCsrRecords.find((r) => r.id === id);
    if (!target) return null;
    target.status = status;
    if (adminNotes !== undefined) {
      target.adminNotes = adminNotes?.trim() || null;
    }
    target.updatedAt = new Date().toISOString();
    const { idempotencyKey: _k, ...rest } = target;
    return rest;
  }

  const [updated] = await db
    .update(csrSponsorshipRegistrations)
    .set({
      status,
      ...(adminNotes !== undefined ? { adminNotes: adminNotes?.trim() || null } : {}),
      updatedAt: new Date(),
    })
    .where(eq(csrSponsorshipRegistrations.id, id))
    .returning();

  return updated ? toAdminRecord(updated) : null;
}
