import {
  CSR_AREA_OF_INTEREST_OPTIONS,
  CSR_VERIFIED_CONTACT,
  type CsrAreaOfInterest,
} from '../data/csr.ts';

export interface CsrEnquiryPayload {
  organizationName: string;
  contactPerson: string;
  designation?: string;
  officialEmail: string;
  phoneNumber: string;
  areaOfInterest: CsrAreaOfInterest;
  proposedInitiative?: string;
  estimatedBudget?: string;
  message: string;
}

export type CsrEnquiryFieldErrors = Partial<
  Record<keyof CsrEnquiryPayload, string>
>;

export type CsrSubmissionOutcome =
  | {
      status: 'email_prepared';
      mailtoUrl: string;
      recipientEmail: string;
    }
  | {
      status: 'error';
      errorMessage: string;
    };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_CHARS = /^[+\d\s().-]+$/;

/**
 * Validates all CSR sponsorship enquiry fields on the client before preparing
 * an email enquiry or sending to a future verified backend endpoint.
 */
export function validateCsrEnquiry(
  values: CsrEnquiryPayload,
): CsrEnquiryFieldErrors {
  const errors: CsrEnquiryFieldErrors = {};

  const orgName = values.organizationName.trim();
  if (!orgName) {
    errors.organizationName = 'Please enter your organization or company name.';
  } else if (orgName.length < 2) {
    errors.organizationName =
      'Organization name must be at least 2 characters.';
  } else if (orgName.length > 140) {
    errors.organizationName =
      'Organization name should be under 140 characters.';
  }

  const contactName = values.contactPerson.trim();
  if (!contactName) {
    errors.contactPerson = 'Please enter the primary contact person name.';
  } else if (contactName.length < 2) {
    errors.contactPerson = 'Contact person name must be at least 2 characters.';
  } else if (contactName.length > 120) {
    errors.contactPerson =
      'Contact person name should be under 120 characters.';
  }

  if (values.designation && values.designation.trim().length > 100) {
    errors.designation = 'Designation should be under 100 characters.';
  }

  const email = values.officialEmail.trim();
  if (!email) {
    errors.officialEmail = 'Please enter an official email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.officialEmail = 'Please enter a valid email address.';
  }

  const phone = values.phoneNumber.trim();
  const digitsOnly = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phoneNumber = 'Please enter a contact phone number.';
  } else if (
    !PHONE_ALLOWED_CHARS.test(phone) ||
    digitsOnly.length < 7 ||
    digitsOnly.length > 15
  ) {
    errors.phoneNumber =
      'Enter a valid phone number (7–15 digits, optional country code).';
  }

  if (!CSR_AREA_OF_INTEREST_OPTIONS.includes(values.areaOfInterest)) {
    errors.areaOfInterest = 'Please select an area of interest.';
  }

  if (
    values.proposedInitiative &&
    values.proposedInitiative.trim().length > 160
  ) {
    errors.proposedInitiative =
      'Proposed initiative should be under 160 characters.';
  }

  if (values.estimatedBudget && values.estimatedBudget.trim().length > 80) {
    errors.estimatedBudget = 'Estimated budget should be under 80 characters.';
  }

  const message = values.message.trim();
  if (!message) {
    errors.message = 'Please share a brief message about your enquiry.';
  } else if (message.length < 10) {
    errors.message = 'Please provide at least 10 characters in your message.';
  } else if (message.length > 1500) {
    errors.message = 'Message should be under 1,500 characters.';
  }

  return errors;
}

/**
 * Builds a properly URL-encoded mailto: link targeting Give Laurels Foundation's
 * verified contact email without storing or logging confidential inputs.
 */
export function buildCsrEnquiryMailtoUrl(payload: CsrEnquiryPayload): string {
  const subject = `CSR Sponsorship Enquiry — ${payload.organizationName.trim()} (${payload.areaOfInterest})`;
  const bodyLines = [
    'Dear Give Laurels Foundation of India Team,',
    '',
    'We would like to start a CSR / corporate partnership conversation.',
    '',
    `Organization / Company: ${payload.organizationName.trim()}`,
    `Contact Person: ${payload.contactPerson.trim()}`,
    ...(payload.designation?.trim()
      ? [`Designation: ${payload.designation.trim()}`]
      : []),
    `Official Email: ${payload.officialEmail.trim()}`,
    `Mobile Number: ${payload.phoneNumber.trim()}`,
    `CSR Focus Area: ${payload.areaOfInterest}`,
    ...(payload.proposedInitiative?.trim()
      ? [`Proposed Partnership / Initiative: ${payload.proposedInitiative.trim()}`]
      : []),
    ...(payload.estimatedBudget?.trim()
      ? [`Estimated CSR Budget: ${payload.estimatedBudget.trim()}`]
      : []),
    '',
    'Message:',
    payload.message.trim(),
    '',
    'Regards,',
    payload.contactPerson.trim(),
  ];

  const params = new URLSearchParams({
    subject,
    body: bodyLines.join('\n'),
  });

  return `mailto:${CSR_VERIFIED_CONTACT.email}?${params.toString().replace(/\+/g, '%20')}`;
}

/**
 * Prepares the verified email enquiry workflow.
 * No Give Laurels CSR backend endpoint exists in the current project, so this
 * service never fabricates a server submission or displays a fake server success.
 */
export async function submitCsrEnquiry(
  payload: CsrEnquiryPayload,
): Promise<CsrSubmissionOutcome> {
  try {
    const mailtoUrl = buildCsrEnquiryMailtoUrl(payload);
    return {
      status: 'email_prepared',
      mailtoUrl,
      recipientEmail: CSR_VERIFIED_CONTACT.email,
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Unable to prepare your partnership email enquiry right now. Please email info@givelaurelsfoundation.com directly.',
    };
  }
}
