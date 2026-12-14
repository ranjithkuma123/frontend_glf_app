import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Handshake,
  Loader2,
  Mail,
  RotateCcw,
} from 'lucide-react';
import {
  CSR_AREA_OF_INTEREST_OPTIONS,
  type CsrAreaOfInterest,
} from '../../data/csr.ts';
import {
  submitCsrEnquiry,
  validateCsrEnquiry,
  type CsrEnquiryFieldErrors,
  type CsrEnquiryPayload,
} from '../../services/csrService.ts';

export interface CsrEnquiryFormProps {
  selectedArea?: CsrAreaOfInterest;
}

const INITIAL_VALUES: CsrEnquiryPayload = {
  organizationName: '',
  contactPerson: '',
  designation: '',
  officialEmail: '',
  phoneNumber: '',
  areaOfInterest: 'Education & Scholarships',
  proposedInitiative: '',
  estimatedBudget: '',
  message: '',
};

/**
 * Mobile-first CSR Partnership Inquiry Form.
 * Validates all required fields, prevents duplicate submissions, supports
 * focus-area pre-selection, and transparently prepares a verified email
 * inquiry to info@givelaurelsfoundation.com without fabricating backend storage.
 */
export const CsrEnquiryForm: React.FC<CsrEnquiryFormProps> = ({
  selectedArea,
}) => {
  const formId = useId();
  const [values, setValues] = useState<CsrEnquiryPayload>({
    ...INITIAL_VALUES,
    areaOfInterest: selectedArea ?? INITIAL_VALUES.areaOfInterest,
  });
  const [fieldErrors, setFieldErrors] = useState<CsrEnquiryFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [preparedMailtoUrl, setPreparedMailtoUrl] = useState<string | null>(
    null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submittingLockRef = useRef(false);

  useEffect(() => {
    if (selectedArea) {
      setValues((prev) => ({ ...prev, areaOfInterest: selectedArea }));
    }
  }, [selectedArea]);

  const handleChange = <K extends keyof CsrEnquiryPayload>(
    field: K,
    nextValue: CsrEnquiryPayload[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setPreparedMailtoUrl(null);
    setSubmitError(null);

    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittingLockRef.current || isSubmitting) {
      return;
    }

    const errors = validateCsrEnquiry(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please review the highlighted fields before submitting.');
      setPreparedMailtoUrl(null);
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      const outcome = await submitCsrEnquiry(values);

      if (outcome.status === 'error') {
        setSubmitError(outcome.errorMessage);
        setPreparedMailtoUrl(null);
        return;
      }

      setPreparedMailtoUrl(outcome.mailtoUrl);

      if (typeof window !== 'undefined') {
        window.location.href = outcome.mailtoUrl;
      }
    } finally {
      setIsSubmitting(false);
      submittingLockRef.current = false;
    }
  };

  const handleReset = () => {
    setValues({
      ...INITIAL_VALUES,
      areaOfInterest: selectedArea ?? INITIAL_VALUES.areaOfInterest,
    });
    setFieldErrors({});
    setSubmitError(null);
    setPreparedMailtoUrl(null);
  };

  const inputBaseClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-[14px] bg-[#F5FBF8] border text-[13px] text-[#003B31] placeholder:text-[#667873] transition-colors focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#E8F9F1]';

  const getFieldClass = (field: keyof CsrEnquiryPayload) =>
    `${inputBaseClass} ${
      fieldErrors[field]
        ? 'border-[#FF6B6B] focus:border-[#E85555]'
        : 'border-[#DDEBE5] focus:border-[#00695C]'
    }`;

  return (
    <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_30px_-14px_rgba(0,105,92,0.16)]">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#00897B] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-6px_rgba(0,105,92,0.5)]"
        >
          <Handshake className="h-5 w-5" strokeWidth={2.1} />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#003B31] leading-snug">
            Start a CSR Partnership With Us
          </h3>
          <p className="text-[12.5px] leading-relaxed text-[#526B65] mt-0.5">
            Let&apos;s work together to create meaningful and measurable social
            impact.
          </p>
        </div>
      </div>

      {/* Honest integration transparency note */}
      <div className="mt-3.5 rounded-[14px] bg-[#F2FBF7] border border-[#DDEBE5] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#172B27]/85">
        Your validated inquiry is prepared as a direct email to{' '}
        <span className="font-bold text-[#00695C]">
          info@givelaurelsfoundation.com
        </span>{' '}
        (no backend CSR submission API is configured yet).
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
        {/* 1. Organization / Company Name * */}
        <div>
          <label
            htmlFor={`${formId}-org`}
            className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
          >
            Organization / Company Name{' '}
            <span className="text-[#FF6B6B]" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id={`${formId}-org`}
            type="text"
            autoComplete="organization"
            required
            value={values.organizationName}
            onChange={(e) => handleChange('organizationName', e.target.value)}
            placeholder="Enter organization or company name"
            aria-invalid={Boolean(fieldErrors.organizationName)}
            aria-describedby={
              fieldErrors.organizationName ? `${formId}-org-err` : undefined
            }
            className={getFieldClass('organizationName')}
          />
          {fieldErrors.organizationName && (
            <p
              id={`${formId}-org-err`}
              role="alert"
              className="mt-1 text-[11.5px] font-semibold text-[#E85555]"
            >
              {fieldErrors.organizationName}
            </p>
          )}
        </div>

        {/* 2 & 3. Contact Person * + Designation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`${formId}-person`}
              className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
            >
              Contact Person{' '}
              <span className="text-[#FF6B6B]" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id={`${formId}-person`}
              type="text"
              autoComplete="name"
              required
              value={values.contactPerson}
              onChange={(e) => handleChange('contactPerson', e.target.value)}
              placeholder="Full name"
              aria-invalid={Boolean(fieldErrors.contactPerson)}
              aria-describedby={
                fieldErrors.contactPerson ? `${formId}-person-err` : undefined
              }
              className={getFieldClass('contactPerson')}
            />
            {fieldErrors.contactPerson && (
              <p
                id={`${formId}-person-err`}
                role="alert"
                className="mt-1 text-[11.5px] font-semibold text-[#E85555]"
              >
                {fieldErrors.contactPerson}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${formId}-designation`}
              className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
            >
              Designation
            </label>
            <input
              id={`${formId}-designation`}
              type="text"
              autoComplete="organization-title"
              value={values.designation ?? ''}
              onChange={(e) => handleChange('designation', e.target.value)}
              placeholder="e.g. CSR Head, Director"
              aria-invalid={Boolean(fieldErrors.designation)}
              className={getFieldClass('designation')}
            />
            {fieldErrors.designation && (
              <p
                role="alert"
                className="mt-1 text-[11.5px] font-semibold text-[#E85555]"
              >
                {fieldErrors.designation}
              </p>
            )}
          </div>
        </div>

        {/* 4 & 5. Official Email * + Mobile Number * */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`${formId}-email`}
              className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
            >
              Official Email{' '}
              <span className="text-[#FF6B6B]" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id={`${formId}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={values.officialEmail}
              onChange={(e) => handleChange('officialEmail', e.target.value)}
              placeholder="name@company.com"
              aria-invalid={Boolean(fieldErrors.officialEmail)}
              aria-describedby={
                fieldErrors.officialEmail ? `${formId}-email-err` : undefined
              }
              className={getFieldClass('officialEmail')}
            />
            {fieldErrors.officialEmail && (
              <p
                id={`${formId}-email-err`}
                role="alert"
                className="mt-1 text-[11.5px] font-semibold text-[#E85555]"
              >
                {fieldErrors.officialEmail}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${formId}-phone`}
              className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
            >
              Mobile Number{' '}
              <span className="text-[#FF6B6B]" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id={`${formId}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={values.phoneNumber}
              onChange={(e) => handleChange('phoneNumber', e.target.value)}
              placeholder="+91 98765 43210"
              aria-invalid={Boolean(fieldErrors.phoneNumber)}
              aria-describedby={
                fieldErrors.phoneNumber ? `${formId}-phone-err` : undefined
              }
              className={getFieldClass('phoneNumber')}
            />
            {fieldErrors.phoneNumber && (
              <p
                id={`${formId}-phone-err`}
                role="alert"
                className="mt-1 text-[11.5px] font-semibold text-[#E85555]"
              >
                {fieldErrors.phoneNumber}
              </p>
            )}
          </div>
        </div>

        {/* 6. CSR Focus Area * */}
        <div>
          <label
            htmlFor={`${formId}-interest`}
            className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
          >
            CSR Focus Area{' '}
            <span className="text-[#FF6B6B]" aria-hidden="true">
              *
            </span>
          </label>
          <select
            id={`${formId}-interest`}
            value={values.areaOfInterest}
            onChange={(e) =>
              handleChange('areaOfInterest', e.target.value as CsrAreaOfInterest)
            }
            aria-invalid={Boolean(fieldErrors.areaOfInterest)}
            className={getFieldClass('areaOfInterest')}
          >
            {CSR_AREA_OF_INTEREST_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.areaOfInterest && (
            <p
              role="alert"
              className="mt-1 text-[11.5px] font-semibold text-[#E85555]"
            >
              {fieldErrors.areaOfInterest}
            </p>
          )}
        </div>

        {/* 7 & 8. Proposed Partnership / Initiative + Estimated CSR Budget (optional) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`${formId}-initiative`}
              className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
            >
              Proposed Partnership / Initiative
            </label>
            <input
              id={`${formId}-initiative`}
              type="text"
              value={values.proposedInitiative ?? ''}
              onChange={(e) =>
                handleChange('proposedInitiative', e.target.value)
              }
              placeholder="e.g. GTST+ Scholarships, Beautician Batch"
              aria-invalid={Boolean(fieldErrors.proposedInitiative)}
              className={getFieldClass('proposedInitiative')}
            />
          </div>

          <div>
            <label
              htmlFor={`${formId}-budget`}
              className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
            >
              Estimated CSR Budget{' '}
              <span className="text-[#667873] font-medium">(optional)</span>
            </label>
            <input
              id={`${formId}-budget`}
              type="text"
              value={values.estimatedBudget ?? ''}
              onChange={(e) => handleChange('estimatedBudget', e.target.value)}
              placeholder="e.g. ₹2L – ₹10L / To be discussed"
              aria-invalid={Boolean(fieldErrors.estimatedBudget)}
              className={getFieldClass('estimatedBudget')}
            />
          </div>
        </div>

        {/* 9. Message * */}
        <div>
          <label
            htmlFor={`${formId}-message`}
            className="block font-display text-[12px] font-bold text-[#003B31] mb-1.5"
          >
            Message{' '}
            <span className="text-[#FF6B6B]" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id={`${formId}-message`}
            rows={4}
            required
            value={values.message}
            onChange={(e) => handleChange('message', e.target.value)}
            placeholder="Share your organization's CSR goals, timeline, or collaboration questions..."
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={
              fieldErrors.message ? `${formId}-message-err` : undefined
            }
            className={`${getFieldClass('message')} min-h-[104px] resize-y`}
          />
          {fieldErrors.message && (
            <p
              id={`${formId}-message-err`}
              role="alert"
              className="mt-1 text-[11.5px] font-semibold text-[#E85555]"
            >
              {fieldErrors.message}
            </p>
          )}
        </div>

        {/* Form-level Error Alert */}
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[14px] bg-[#FFF0F0] border border-[#FAD0D0] px-3.5 py-3 text-[12px] text-[#9E2A5E]"
          >
            <AlertCircle
              className="h-4 w-4 shrink-0 mt-0.5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>{submitError}</span>
          </div>
        )}

        {/* Honest Email-Draft Ready State */}
        {preparedMailtoUrl && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-[18px] bg-[#F2FBF7] border border-[#B7DFD1] p-3.5 space-y-2.5"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
                strokeWidth={2.3}
                aria-hidden="true"
              />
              <div className="min-w-0 text-[12px] leading-relaxed text-[#003B31]">
                <p className="font-display font-extrabold">
                  Partnership inquiry email draft prepared
                </p>
                <p className="text-[#526B65] mt-0.5">
                  Send the pre-filled email from your mail client to{' '}
                  <span className="font-semibold text-[#004D40]">
                    info@givelaurelsfoundation.com
                  </span>{' '}
                  to complete delivery.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={preparedMailtoUrl}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#00695C] text-white font-display text-[12px] font-bold transition-all hover:brightness-105 active:scale-[0.98]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Open Email Draft</span>
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-white border border-[#DDEBE5] text-[#003B31] font-display text-[12px] font-bold transition-colors hover:border-[#B7DFD1] active:scale-[0.98]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Reset Form</span>
              </button>
            </div>
          </div>
        )}

        {/* Submit Action */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full bg-gradient-to-r from-[#00695C] via-[#00796B] to-[#00897B] text-white font-display text-[14px] font-bold tracking-[-0.01em] shadow-[0_12px_24px_-8px_rgba(0,105,92,0.55)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Preparing Inquiry...</span>
            </>
          ) : (
            <>
              <span>Submit Partnership Inquiry</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
