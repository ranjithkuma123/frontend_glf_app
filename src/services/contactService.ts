import { CONTACT_US_COPY } from '../data/contact.ts';
import { resolveProductionHttpsAssetUrl } from '../data/isoCertifications.ts';

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Hidden anti-spam honeypot field — must stay empty for real submissions. */
  honeypot?: string;
}

export type ContactFormErrors = Partial<
  Record<'name' | 'email' | 'subject' | 'message', string>
>;

export type ContactSubmissionOutcome =
  | {
      status: 'submitted';
      message: string;
    }
  | {
      status: 'backend_not_configured';
      errorMessage: string;
      fallbackMailtoUrl: string;
    }
  | {
      status: 'error';
      errorMessage: string;
      fallbackMailtoUrl: string;
    };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Resolves the optional verified HTTPS backend contact submission endpoint
 * configured via VITE_CONTACT_FORM_API_URL. Never uses localhost or HTTP.
 */
export function getConfiguredContactEndpoint(): string | undefined {
  return resolveProductionHttpsAssetUrl(
    import.meta.env?.VITE_CONTACT_FORM_API_URL,
  );
}

/**
 * Validates all four required Contact Us form fields.
 */
export function validateContactForm(
  values: ContactFormValues,
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 120) {
    errors.name = 'Name must be under 120 characters.';
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const subject = values.subject.trim();
  if (!subject) {
    errors.subject = 'Please enter a subject.';
  } else if (subject.length < 3) {
    errors.subject = 'Subject must be at least 3 characters.';
  } else if (subject.length > 160) {
    errors.subject = 'Subject must be under 160 characters.';
  }

  const message = values.message.trim();
  if (!message) {
    errors.message = 'Please enter your message.';
  } else if (message.length < 10) {
    errors.message = 'Please write at least 10 characters in your message.';
  } else if (message.length > 2000) {
    errors.message = 'Message must be under 2,000 characters.';
  }

  return errors;
}

/**
 * Builds a prefilled mailto: fallback URL targeting info@givelaurelsfoundation.com
 * so users can still send their message via their email app if the backend
 * endpoint is not yet configured or temporarily unreachable.
 */
export function buildContactFallbackMailtoUrl(
  values: ContactFormValues,
): string {
  const subject = values.subject.trim();
  const bodyLines = [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    '',
    values.message.trim(),
  ];

  const params = new URLSearchParams({
    subject,
    body: bodyLines.join('\n'),
  });

  return `mailto:${CONTACT_US_COPY.emailAddress}?${params
    .toString()
    .replace(/\+/g, '%20')}`;
}

/**
 * Submits the Contact Us message to a configured HTTPS backend API endpoint.
 *
 * Honesty & security guarantee:
 * - Never fabricates a success message when no backend submission API exists.
 * - Rejects honeypot-filled automated bot submissions silently/safely.
 * - Preserves user input on error or unconfigured backend and returns a
 *   prefilled mailto: fallback targeting info@givelaurelsfoundation.com.
 */
export async function submitContactMessage(
  values: ContactFormValues,
  endpointUrl: string | undefined = getConfiguredContactEndpoint(),
): Promise<ContactSubmissionOutcome> {
  const fallbackMailtoUrl = buildContactFallbackMailtoUrl(values);

  // Basic anti-spam honeypot check
  if (values.honeypot && values.honeypot.trim().length > 0) {
    return {
      status: 'error',
      errorMessage: 'Unable to process this submission. Please try again.',
      fallbackMailtoUrl,
    };
  }

  if (!endpointUrl) {
    return {
      status: 'backend_not_configured',
      errorMessage:
        'Direct in-app message delivery requires a configured foundation backend endpoint (VITE_CONTACT_FORM_API_URL). Your message was NOT sent yet — you can send it right now using your email app below.',
      fallbackMailtoUrl,
    };
  }

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        recipient: CONTACT_US_COPY.emailAddress,
      }),
    });

    if (!response.ok) {
      return {
        status: 'error',
        errorMessage: `We could not deliver your message right now (server responded with status ${response.status}). Your message has been kept below so you can retry or send via email.`,
        fallbackMailtoUrl,
      };
    }

    return {
      status: 'submitted',
      message:
        'Thank you! Your message has been submitted to Give Laurels Foundation of India.',
    };
  } catch {
    return {
      status: 'error',
      errorMessage:
        'Network error while sending your message. Please check your internet connection and retry, or send directly via your email app.',
      fallbackMailtoUrl,
    };
  }
}
