import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  RotateCcw,
  Send,
} from 'lucide-react';
import { CONTACT_US_COPY } from '../../data/contact.ts';
import {
  submitContactMessage,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
  type ContactSubmissionOutcome,
} from '../../services/contactService.ts';

const INITIAL_FORM_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  honeypot: '',
};

/**
 * Interactive "Send Us a Message" form for the Home tab Contact Us section.
 * Enforces strict lavender/violet/pink/white styling, mobile keyboard-safe
 * focus scrolling, per-field validation, duplicate-submit prevention, and
 * honest backend delivery status with a prefilled mailto: fallback.
 */
export const ContactMessageForm: React.FC = () => {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_FORM_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<ContactSubmissionOutcome | null>(null);

  const handleFieldFocus = (
    event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const target = event.currentTarget;
    window.setTimeout(() => {
      if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
  };

  const handleChange = (
    field: keyof ContactFormValues,
    nextValue: string,
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));

    if (field !== 'honeypot' && errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }

    if (outcome && outcome.status === 'submitted') {
      setOutcome(null);
    }
  };

  const submitForm = async () => {
    if (isSubmitting) return;

    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setOutcome(null);
      return;
    }

    setErrors({});
    setOutcome(null);
    setIsSubmitting(true);

    try {
      const result = await submitContactMessage(values);
      setOutcome(result);

      if (result.status === 'submitted') {
        setValues(INITIAL_FORM_VALUES);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitForm();
  };

  const inputBaseClass =
    'w-full rounded-2xl bg-[#F5FBF8] border px-3.5 py-3 text-[14px] text-[#172B27] placeholder:text-[#667873] transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00695C]/25';

  const getFieldBorderClass = (field: keyof ContactFormErrors) =>
    errors[field]
      ? 'border-[#D94343] bg-[#FFF0F0]/35 focus:border-[#D94343]'
      : 'border-[#DDEBE5] focus:border-[#00695C]';

  return (
    <article className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_12px_30px_-16px_rgba(0,105,92,0.18)]">
      {/* Header */}
      <div className="flex items-start gap-3">
        <span
          className="h-11 w-11 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Send className="h-5 w-5" strokeWidth={2.1} />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-[17px] font-extrabold leading-snug text-[#172B27]">
            {CONTACT_US_COPY.formHeading}
          </h3>
          <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5">
            {CONTACT_US_COPY.formSubtitle}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
        {/* Hidden honeypot field for basic anti-spam protection */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="contact-company-website">Website</label>
          <input
            id="contact-company-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.honeypot ?? ''}
            onChange={(e) => handleChange('honeypot', e.target.value)}
          />
        </div>

        {/* Your Name */}
        <div>
          <label
            htmlFor="contact-name"
            className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1.5"
          >
            Your Name <span className="text-[#D94343]">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Enter your full name"
            value={values.name}
            onFocus={handleFieldFocus}
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={`${inputBaseClass} min-h-[48px] ${getFieldBorderClass('name')}`}
          />
          {errors.name && (
            <p
              id="contact-name-error"
              role="alert"
              className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
            >
              {errors.name}
            </p>
          )}
        </div>

        {/* Your Email */}
        <div>
          <label
            htmlFor="contact-email"
            className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1.5"
          >
            Your Email <span className="text-[#D94343]">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onFocus={handleFieldFocus}
            onChange={(e) => handleChange('email', e.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className={`${inputBaseClass} min-h-[48px] ${getFieldBorderClass('email')}`}
          />
          {errors.email && (
            <p
              id="contact-email-error"
              role="alert"
              className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Subject */}
        <div>
          <label
            htmlFor="contact-subject"
            className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1.5"
          >
            Subject <span className="text-[#D94343]">*</span>
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            placeholder="Collaboration, program inquiry, or partnership"
            value={values.subject}
            onFocus={handleFieldFocus}
            onChange={(e) => handleChange('subject', e.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={
              errors.subject ? 'contact-subject-error' : undefined
            }
            className={`${inputBaseClass} min-h-[48px] ${getFieldBorderClass('subject')}`}
          />
          {errors.subject && (
            <p
              id="contact-subject-error"
              role="alert"
              className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
            >
              {errors.subject}
            </p>
          )}
        </div>

        {/* Your Message */}
        <div>
          <label
            htmlFor="contact-message"
            className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1.5"
          >
            Your Message <span className="text-[#D94343]">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            required
            placeholder="Write your message, question, or proposal..."
            value={values.message}
            onFocus={handleFieldFocus}
            onChange={(e) => handleChange('message', e.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={
              errors.message ? 'contact-message-error' : undefined
            }
            className={`${inputBaseClass} min-h-[116px] resize-y leading-relaxed ${getFieldBorderClass('message')}`}
          />
          {errors.message && (
            <p
              id="contact-message-error"
              role="alert"
              className="mt-1.5 text-[12px] font-medium text-[#B32D2D]"
            >
              {errors.message}
            </p>
          )}
        </div>

        {/* Confirmed Server 2xx Success Banner */}
        {outcome?.status === 'submitted' && (
          <div
            role="status"
            className="rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] p-3.5 flex items-start gap-2.5"
          >
            <CheckCircle2
              className="h-4 w-4 text-[#004D40] shrink-0 mt-0.5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <p className="text-[12.5px] font-medium leading-relaxed text-[#172B27]">
              {outcome.message}
            </p>
          </div>
        )}

        {/* Honest Error or Unconfigured Backend Notice (Preserves User Input) */}
        {(outcome?.status === 'backend_not_configured' ||
          outcome?.status === 'error') && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FFF0F0]/60 border border-[#FAD0D0] p-3.5 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="h-4 w-4 text-[#B32D2D] shrink-0 mt-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <p className="text-[12.5px] leading-relaxed text-[#172B27]">
                {outcome.errorMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={outcome.fallbackMailtoUrl}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#00695C] text-white font-display text-[12.5px] font-bold transition-colors duration-150 hover:bg-[#004D40] active:scale-[0.98]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>Send via Email App</span>
              </a>

              <button
                type="button"
                onClick={() => void submitForm()}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#DDEBE5] text-[#004D40] font-display text-[12.5px] font-bold transition-colors duration-150 hover:bg-[#F5FBF8] active:scale-[0.98]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}

        {/* Primary Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-4 py-3 rounded-2xl bg-[#00695C] text-white font-display text-[14px] font-bold shadow-[0_10px_22px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 hover:bg-[#004D40] active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Sending Message...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{CONTACT_US_COPY.submitButtonLabel}</span>
            </>
          )}
        </button>
      </form>
    </article>
  );
};
