import { auth, authFetch } from '../lib/firebase.ts';

export const CSR_SPONSORSHIP_CATEGORY_OPTIONS = [
  'Education & Scholarships',
  'Skill Development',
  'Women Empowerment',
  'Science & Innovation',
  'Teacher Development',
  'Community Welfare',
  'Other',
] as const;

export type CsrSponsorshipCategory =
  (typeof CSR_SPONSORSHIP_CATEGORY_OPTIONS)[number];

export const CSR_SPONSORSHIP_STATUS_OPTIONS = [
  'New',
  'Under Review',
  'Contacted',
  'Approved',
  'Rejected',
] as const;

export type CsrSponsorshipStatus =
  (typeof CSR_SPONSORSHIP_STATUS_OPTIONS)[number];

export interface CsrSponsorshipFormValues {
  organizationName: string;
  contactPerson: string;
  designation: string;
  mobileNumber: string;
  emailAddress: string;
  organizationAddress: string;
  sponsorshipCategory: CsrSponsorshipCategory;
  contributionAmount: string;
  sponsorshipProposal: string;
}

export type CsrSponsorshipFieldErrors = Partial<
  Record<keyof CsrSponsorshipFormValues, string>
>;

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

export type CsrSponsorshipSubmitResult =
  | {
      ok: true;
      duplicate: boolean;
      registration: CsrSponsorshipReceipt;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: CsrSponsorshipFieldErrors;
    };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_ALLOWED_CHARS = /^[+\d\s()-]+$/;

/**
 * Validates and normalizes an Indian mobile number (10 digits starting with 6–9,
 * optionally prefixed with +91, 91, or 0). Returns normalized `+91 XXXXXXXXXX`
 * or null if invalid.
 */
export function normalizeIndianMobile(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || !INDIAN_MOBILE_ALLOWED_CHARS.test(trimmed)) {
    return null;
  }

  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }

  return `+91 ${digits}`;
}

/**
 * Parses a positive Indian Rupee contribution amount from user text input.
 * Rejects zero, negative, non-numeric, NaN, or unrealistically large values.
 */
export function parseContributionAmountInr(raw: string): number | null {
  const cleaned = raw.trim().replace(/[₹,\s]/g, '');
  if (!cleaned || !/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000_000) {
    return null;
  }
  return Math.round(amount);
}

/**
 * Formats an INR integer amount using Indian numbering (e.g. ₹2,50,000).
 */
export function formatInrAmount(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Generates a unique idempotency key per form draft to prevent duplicate
 * submissions on accidental double-clicks or network retries.
 */
export function createSubmissionIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `csr-${crypto.randomUUID()}`;
  }
  return `csr-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Validates all 9 required fields of the official Give Laurels Foundation
 * CSR Sponsorship Registration Form.
 */
export function validateCsrSponsorshipForm(
  values: CsrSponsorshipFormValues,
): CsrSponsorshipFieldErrors {
  const errors: CsrSponsorshipFieldErrors = {};

  const orgName = values.organizationName.trim();
  if (!orgName) {
    errors.organizationName = 'Sponsor / Organization Name is required.';
  } else if (orgName.length < 2) {
    errors.organizationName = 'Organization name must be at least 2 characters.';
  } else if (orgName.length > 160) {
    errors.organizationName = 'Organization name must be 160 characters or fewer.';
  }

  const contactPerson = values.contactPerson.trim();
  if (!contactPerson) {
    errors.contactPerson = 'Contact Person name is required.';
  } else if (contactPerson.length < 2) {
    errors.contactPerson = 'Contact person name must be at least 2 characters.';
  } else if (contactPerson.length > 120) {
    errors.contactPerson = 'Contact person name must be 120 characters or fewer.';
  }

  const designation = values.designation.trim();
  if (!designation) {
    errors.designation = 'Designation is required.';
  } else if (designation.length < 2) {
    errors.designation = 'Designation must be at least 2 characters.';
  } else if (designation.length > 100) {
    errors.designation = 'Designation must be 100 characters or fewer.';
  }

  const mobile = values.mobileNumber.trim();
  if (!mobile) {
    errors.mobileNumber = 'Mobile Number is required.';
  } else if (!normalizeIndianMobile(mobile)) {
    errors.mobileNumber =
      'Enter a valid 10-digit Indian mobile number (starts with 6–9, optional +91).';
  }

  const email = values.emailAddress.trim();
  if (!email) {
    errors.emailAddress = 'Email Address is required.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.emailAddress = 'Please enter a valid official email address.';
  }

  const address = values.organizationAddress.trim();
  if (!address) {
    errors.organizationAddress = 'Organization Address is required.';
  } else if (address.length < 5) {
    errors.organizationAddress =
      'Please enter a complete organization address (at least 5 characters).';
  } else if (address.length > 400) {
    errors.organizationAddress =
      'Organization address must be 400 characters or fewer.';
  }

  if (!CSR_SPONSORSHIP_CATEGORY_OPTIONS.includes(values.sponsorshipCategory)) {
    errors.sponsorshipCategory = 'Please select a sponsorship category.';
  }

  const parsedAmount = parseContributionAmountInr(values.contributionAmount);
  if (!values.contributionAmount.trim()) {
    errors.contributionAmount = 'Sponsorship Contribution (₹) is required.';
  } else if (parsedAmount === null) {
    errors.contributionAmount =
      'Enter a valid positive amount in ₹ (e.g. 50000 or 250000).';
  }

  const proposal = values.sponsorshipProposal.trim();
  if (!proposal) {
    errors.sponsorshipProposal = 'Message / Sponsorship Proposal is required.';
  } else if (proposal.length < 10) {
    errors.sponsorshipProposal =
      'Please provide at least 10 characters describing your sponsorship proposal.';
  } else if (proposal.length > 2500) {
    errors.sponsorshipProposal =
      'Sponsorship proposal must be 2,500 characters or fewer.';
  }

  return errors;
}

/**
 * Submits a validated CSR Sponsorship Registration directly to the backend
 * Cloud SQL PostgreSQL endpoint (`POST /api/csr/sponsorships`).
 * Never fakes confirmation — confirms only when the server returns a persisted receipt.
 */
export async function submitCsrSponsorshipRegistration(
  values: CsrSponsorshipFormValues,
  idempotencyKey: string,
): Promise<CsrSponsorshipSubmitResult> {
  const clientErrors = validateCsrSponsorshipForm(values);
  if (Object.keys(clientErrors).length > 0) {
    return {
      ok: false,
      error: 'Please correct the highlighted fields before submitting.',
      fieldErrors: clientErrors,
    };
  }

  const normalizedMobile = normalizeIndianMobile(values.mobileNumber);
  const contributionAmountInr = parseContributionAmountInr(
    values.contributionAmount,
  );
  if (!normalizedMobile || contributionAmountInr === null) {
    return {
      ok: false,
      error: 'Please enter a valid Indian mobile number and positive ₹ amount.',
      fieldErrors: clientErrors,
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  try {
    await auth.authStateReady();
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Optional token attachment; unauthenticated sponsors can still register
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch('/api/csr/sponsorships', {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        organizationName: values.organizationName.trim(),
        contactPerson: values.contactPerson.trim(),
        designation: values.designation.trim(),
        mobileNumber: normalizedMobile,
        emailAddress: values.emailAddress.trim(),
        organizationAddress: values.organizationAddress.trim(),
        sponsorshipCategory: values.sponsorshipCategory,
        contributionAmountInr,
        sponsorshipProposal: values.sponsorshipProposal.trim(),
        idempotencyKey,
      }),
    });

    const data = (await response.json().catch(() => null)) as {
      registration?: CsrSponsorshipReceipt;
      duplicate?: boolean;
      error?: string;
      fieldErrors?: CsrSponsorshipFieldErrors;
    } | null;

    if (!response.ok || !data?.registration?.referenceCode) {
      return {
        ok: false,
        error:
          data?.error ||
          `Unable to save your CSR sponsorship registration right now (HTTP ${response.status}). Please try again.`,
        fieldErrors: data?.fieldErrors,
      };
    }

    return {
      ok: true,
      duplicate: Boolean(data.duplicate),
      registration: data.registration,
    };
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError';
    return {
      ok: false,
      error: isAbort
        ? 'The submission request timed out. Please check your connection and try again.'
        : 'Unable to reach the CSR registration server. Please check your internet connection and try again.',
    };
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

/**
 * Checks whether the currently signed-in Firebase user is an authorized CSR admin.
 */
export async function checkCsrAdminAccess(): Promise<boolean> {
  try {
    const res = await authFetch('/api/admin/csr/access');
    if (!res.ok) return false;
    const data = (await res.json()) as { isAdmin?: boolean };
    return Boolean(data.isAdmin);
  } catch {
    return false;
  }
}

/**
 * Loads CSR sponsorship registrations for an authorized administrator.
 */
export async function fetchAdminCsrSponsorships(
  status?: CsrSponsorshipStatus,
): Promise<{ ok: true; submissions: CsrSponsorshipAdminRecord[] } | { ok: false; error: string }> {
  try {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await authFetch(`/api/admin/csr/sponsorships${query}`);
    const data = (await res.json().catch(() => null)) as {
      submissions?: CsrSponsorshipAdminRecord[];
      error?: string;
    } | null;
    if (!res.ok || !Array.isArray(data?.submissions)) {
      return {
        ok: false,
        error: data?.error || `Failed to load CSR submissions (HTTP ${res.status}).`,
      };
    }
    return { ok: true, submissions: data.submissions };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Unable to load CSR sponsorship submissions.',
    };
  }
}

/**
 * Updates a CSR sponsorship submission's review status on the backend.
 */
export async function updateAdminCsrSponsorshipStatus(
  id: string,
  status: CsrSponsorshipStatus,
  adminNotes?: string,
): Promise<{ ok: true; submission: CsrSponsorshipAdminRecord } | { ok: false; error: string }> {
  try {
    const res = await authFetch(
      `/api/admin/csr/sponsorships/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          ...(adminNotes !== undefined ? { adminNotes } : {}),
        }),
      },
    );
    const data = (await res.json().catch(() => null)) as {
      submission?: CsrSponsorshipAdminRecord;
      error?: string;
    } | null;
    if (!res.ok || !data?.submission) {
      return {
        ok: false,
        error: data?.error || `Failed to update status (HTTP ${res.status}).`,
      };
    }
    return { ok: true, submission: data.submission };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Unable to update sponsorship inquiry status.',
    };
  }
}
