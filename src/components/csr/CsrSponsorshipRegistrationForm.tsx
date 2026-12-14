import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Globe,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { FOUNDATION_IDENTITY } from '../../data/foundation.ts';
import { ISO_CERTIFICATIONS } from '../../data/isoCertifications.ts';
import {
  CSR_SPONSORSHIP_CATEGORY_OPTIONS,
  createSubmissionIdempotencyKey,
  formatInrAmount,
  parseContributionAmountInr,
  submitCsrSponsorshipRegistration,
  validateCsrSponsorshipForm,
  type CsrSponsorshipCategory,
  type CsrSponsorshipFieldErrors,
  type CsrSponsorshipFormValues,
  type CsrSponsorshipReceipt,
} from '../../services/csrSponsorshipService.ts';
import { FoundationLogo } from '../ui/index.ts';

export interface CsrSponsorshipRegistrationFormProps {
  selectedCategory?: CsrSponsorshipCategory;
}

const INITIAL_VALUES: CsrSponsorshipFormValues = {
  organizationName: '',
  contactPerson: '',
  designation: '',
  mobileNumber: '',
  emailAddress: '',
  organizationAddress: '',
  sponsorshipCategory: 'Education & Scholarships',
  contributionAmount: '',
  sponsorshipProposal: '',
};

const CSR_PORTAL_BENEFITS = [
  'Support student scholarships, education & skill development.',
  'Brand visibility across Give Laurels national initiatives & events.',
  'Official CSR recognition, certificates & impact reporting.',
  'Empower youth, women & underprivileged communities across India.',
] as const;

const CSR_PORTAL_CONTACT = {
  address:
    '306, 3rd Floor, SPACE TREE, UNITON I HUB, HUDA TECHNO ENCLAVE, BESIDE RAIDURG METRO STATION, HI-TECH CITY, MADHAPUR, HYDERABAD - 500081',
  phoneDisplay: '+91 8520097369',
  phoneHref: 'tel:+918520097369',
  email: 'givelaurelsfoundationofindia@gmail.com',
  emailHref: 'mailto:givelaurelsfoundationofindia@gmail.com',
  websiteDisplay: 'www.givelaurelsfoundation.com',
} as const;

/**
 * Education-themed illustration featuring stacked books, graduation cap,
 * and a sprouting plant representing scholarship growth & opportunity.
 */
const CsrEducationBooksIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-32',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 260 132"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      <defs>
        <radialGradient id={`edu-glow-${uid}`} cx="50%" cy="52%" r="48%">
          <stop offset="0%" stopColor="#FFC107" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#26A69A" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#004D40" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`book-teal-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#26A69A" />
          <stop offset="100%" stopColor="#00695C" />
        </linearGradient>
        <linearGradient id={`book-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFC107" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`book-coral-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF8A80" />
          <stop offset="100%" stopColor="#FF6B6B" />
        </linearGradient>
        <linearGradient id={`leaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>

      {/* Soft Aura */}
      <ellipse cx="130" cy="70" rx="108" ry="52" fill={`url(#edu-glow-${uid})`} />

      {/* Ground Shadow */}
      <ellipse cx="130" cy="116" rx="88" ry="8" fill="#00251E" fillOpacity="0.45" />

      {/* Bottom Book (Deep Teal) */}
      <rect x="44" y="96" width="136" height="18" rx="4" fill={`url(#book-teal-${uid})`} />
      <rect x="50" y="100" width="122" height="10" rx="2" fill="#E8F9F1" fillOpacity="0.94" />
      <rect x="44" y="96" width="14" height="18" rx="3" fill="#004D40" />

      {/* Middle Book (Amber) */}
      <rect x="54" y="78" width="122" height="18" rx="4" fill={`url(#book-gold-${uid})`} />
      <rect x="60" y="82" width="108" height="10" rx="2" fill="#FFFDF6" fillOpacity="0.95" />
      <rect x="54" y="78" width="13" height="18" rx="3" fill="#D97706" />

      {/* Top Book (Coral) */}
      <rect x="64" y="61" width="104" height="17" rx="4" fill={`url(#book-coral-${uid})`} />
      <rect x="70" y="65" width="90" height="9" rx="2" fill="#FFFFFF" fillOpacity="0.94" />
      <rect x="64" y="61" width="12" height="17" rx="3" fill="#D94848" />

      {/* Graduation Cap perched on Books */}
      <g transform="translate(64, 18)">
        {/* Cap Base */}
        <path
          d="M26 24 C26 20, 74 20, 74 24 L71 39 C60 44, 40 44, 29 39 Z"
          fill="#004D40"
          stroke="#B2DFDB"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        {/* Mortarboard Diamond */}
        <polygon
          points="50,6 96,21 50,35 4,21"
          fill="#00695C"
          stroke="#FFC107"
          strokeWidth="1.6"
        />
        <polygon points="50,9 90,21 50,32 10,21" fill="#00897B" fillOpacity="0.6" />
        {/* Amber Tassel */}
        <circle cx="50" cy="20" r="3.2" fill="#FFC107" />
        <path
          d="M50 20 C68 23, 84 26, 86 38"
          stroke="#FFB300"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <rect x="83" y="37" width="6" height="11" rx="3" fill="#FFC107" />
      </g>

      {/* Sprouting Growth Plant in Coral / Amber Pot beside the books */}
      <g transform="translate(174, 44)">
        {/* Pot */}
        <path d="M12 48 L48 48 L43 70 L17 70 Z" fill="#FF6B6B" />
        <rect x="9" y="42" width="42" height="8" rx="3.5" fill="#FFC107" />
        {/* Soil */}
        <ellipse cx="30" cy="42" rx="16" ry="3.5" fill="#7C2D12" />
        {/* Stem */}
        <path
          d="M30 41 C30 28, 30 20, 30 12"
          stroke="#34D399"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Left Leaf */}
        <path
          d="M30 27 C16 26, 9 16, 13 8 C22 8, 30 16, 30 27 Z"
          fill={`url(#leaf-${uid})`}
        />
        {/* Right Leaf */}
        <path
          d="M30 23 C44 21, 51 11, 47 4 C38 5, 30 12, 30 23 Z"
          fill="#34D399"
        />
        {/* Top Sparkle */}
        <path
          d="M30 0 L31.6 4.4 L36 6 L31.6 7.6 L30 12 L28.4 7.6 L24 6 L28.4 4.4 Z"
          fill="#FFE082"
        />
      </g>

      {/* Subtle Accent Sparkles */}
      <circle cx="38" cy="40" r="2.5" fill="#FFC107" fillOpacity="0.85" />
      <circle cx="234" cy="34" r="2" fill="#80CBC4" fillOpacity="0.9" />
      <circle cx="226" cy="86" r="2.2" fill="#FFC107" fillOpacity="0.7" />
    </svg>
  );
};

/**
 * Official Give Laurels Foundation of India — CSR Sponsorship Registration Form.
 * - Permanent section inside the CSR tab.
 * - Styled in the app's official Deep Teal, Dark Teal, Amber, Coral, Mint Green
 *   & White theme while preserving the original Give Laurels Foundation logo.
 * - Submits directly to Cloud SQL PostgreSQL via `POST /api/csr/sponsorships`
 *   with strict validation, duplicate protection, and server-confirmed receipt.
 */
export const CsrSponsorshipRegistrationForm: React.FC<
  CsrSponsorshipRegistrationFormProps
> = ({ selectedCategory }) => {
  const formId = useId();
  const [values, setValues] = useState<CsrSponsorshipFormValues>({
    ...INITIAL_VALUES,
    sponsorshipCategory:
      selectedCategory ?? INITIAL_VALUES.sponsorshipCategory,
  });
  const [fieldErrors, setFieldErrors] = useState<CsrSponsorshipFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    registration: CsrSponsorshipReceipt;
    duplicate: boolean;
  } | null>(null);

  const submittingLockRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(createSubmissionIdempotencyKey());

  useEffect(() => {
    if (selectedCategory) {
      setValues((prev) => ({ ...prev, sponsorshipCategory: selectedCategory }));
    }
  }, [selectedCategory]);

  const parsedContributionPreview = useMemo(() => {
    const parsed = parseContributionAmountInr(values.contributionAmount);
    return parsed !== null ? formatInrAmount(parsed) : null;
  }, [values.contributionAmount]);

  const handleChange = <K extends keyof CsrSponsorshipFormValues>(
    field: K,
    nextValue: CsrSponsorshipFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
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

    const errors = validateCsrSponsorshipForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please review and complete the highlighted fields.');
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      const result = await submitCsrSponsorshipRegistration(
        values,
        idempotencyKeyRef.current,
      );

      if (!result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setSubmitError(result.error);
        return;
      }

      setConfirmedReceipt({
        registration: result.registration,
        duplicate: result.duplicate,
      });
      // Rotate idempotency key only after confirmed persistence so another
      // brand-new registration can be submitted cleanly after reset.
      idempotencyKeyRef.current = createSubmissionIdempotencyKey();
    } finally {
      setIsSubmitting(false);
      submittingLockRef.current = false;
    }
  };

  const handleReset = () => {
    setValues({
      ...INITIAL_VALUES,
      sponsorshipCategory:
        selectedCategory ?? INITIAL_VALUES.sponsorshipCategory,
    });
    setFieldErrors({});
    setSubmitError(null);
    setConfirmedReceipt(null);
    idempotencyKeyRef.current = createSubmissionIdempotencyKey();
  };

  const inputBaseClass =
    'w-full min-h-[46px] px-3.5 py-2.5 rounded-[12px] bg-[#F5FBF8] border text-[14px] text-[#172B27] placeholder:text-[#667873]/80 transition-colors focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#00695C]/20';

  const getFieldClass = (field: keyof CsrSponsorshipFormValues) =>
    `${inputBaseClass} ${
      fieldErrors[field]
        ? 'border-[#DC2626] bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-[#FECACA]'
        : 'border-[#DDEBE5] focus:border-[#00695C]'
    }`;

  return (
    <div className="overflow-hidden rounded-[22px] sm:rounded-[24px] bg-white border border-[#DDEBE5] shadow-[0_18px_42px_-18px_rgba(0,77,64,0.2)]">
      {/* 1. Organization Header Bar (Official Deep Teal Gradient + Amber Accents) */}
      <div className="relative bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] px-4 py-4 sm:px-6 sm:py-5 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#FFC107]/22 blur-2xl"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="rounded-full bg-white p-1 shadow-[0_6px_18px_-4px_rgba(0,0,0,0.28)] shrink-0">
              <FoundationLogo size="md" shape="circle" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-[15px] sm:text-[17.5px] font-extrabold tracking-[0.02em] text-white leading-tight uppercase">
                GIVE LAURELS FOUNDATION OF INDIA
              </h3>
              <p className="text-[11.5px] sm:text-[12.5px] text-[#E8F9F1] leading-snug mt-0.5 font-medium">
                {FOUNDATION_IDENTITY.commitmentLine}
              </p>
            </div>
          </div>
        </div>

        {/* Verified Organization Contact Strip */}
        <div className="relative z-10 mt-3.5 pt-3 border-t border-white/15 space-y-2 text-[11px] sm:text-[11.5px] text-[#E8F9F1]">
          <p className="flex items-start gap-2 leading-relaxed">
            <MapPin
              className="h-3.5 w-3.5 text-[#FFC107] shrink-0 mt-0.5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>{CSR_PORTAL_CONTACT.address}</span>
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <a
              href={CSR_PORTAL_CONTACT.phoneHref}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FFE082] transition-colors"
            >
              <Phone
                className="h-3.5 w-3.5 text-[#FFC107] shrink-0"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>{CSR_PORTAL_CONTACT.phoneDisplay}</span>
            </a>

            <a
              href={CSR_PORTAL_CONTACT.emailHref}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FFE082] transition-colors break-all"
            >
              <Mail
                className="h-3.5 w-3.5 text-[#FFC107] shrink-0"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>{CSR_PORTAL_CONTACT.email}</span>
            </a>

            <span className="inline-flex items-center gap-1.5 font-semibold text-[#E8F9F1]">
              <Globe
                className="h-3.5 w-3.5 text-[#FFC107] shrink-0"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>{CSR_PORTAL_CONTACT.websiteDisplay}</span>
            </span>
          </div>

          {/* Verified Legal Status & ISO Standards (only published from verified project records) */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/12 border border-[#FFC107]/45 text-[10.5px] font-bold text-[#FFF8E1] leading-snug">
              <ShieldCheck className="h-3 w-3 text-[#FFC107] shrink-0" aria-hidden="true" />
              <span>{FOUNDATION_IDENTITY.legalIdentity}</span>
            </span>
            {ISO_CERTIFICATIONS.map((cert) => (
              <span
                key={cert.id}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/22 text-[10.5px] font-semibold text-[#E8F9F1]"
              >
                <Award className="h-3 w-3 text-[#FFC107]" aria-hidden="true" />
                <span>{cert.standardCode}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Amber-Coral Accent Divider Line */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#FFC107] via-[#FFB300] to-[#FF6B6B]"
      />

      {/* 2. Mobile-First Stacked Portal Body (Always Full-Width Inside App Shell) */}
      <div className="flex flex-col">
        {/* Compact CSR Benefits & Credentials Summary Strip */}
        <aside
          aria-label="CSR partnership benefits and credentials"
          className="relative bg-gradient-to-br from-[#004D40] via-[#005B4F] to-[#003D33] px-4 py-4 sm:px-5 sm:py-5 text-white space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <div className="rounded-full bg-white/95 p-0.5 shrink-0">
                  <FoundationLogo size="sm" shape="circle" />
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFC107]/20 border border-[#FFC107]/55 text-[#FFE082] font-display text-[10px] font-extrabold tracking-[0.08em] uppercase">
                  CSR SPONSORSHIP
                </span>
              </div>

              <h4 className="font-display text-[17.5px] sm:text-[19px] font-extrabold leading-[1.2] text-white">
                Partner With Us to Create Opportunities
              </h4>
              <div
                aria-hidden="true"
                className="h-1 w-12 rounded-full bg-gradient-to-r from-[#FFC107] to-[#FFD54F]"
              />
            </div>

            {/* Education-Themed Illustration: Books, Graduation Cap & Plant */}
            <div className="w-[104px] sm:w-[136px] shrink-0 flex items-center justify-center">
              <CsrEducationBooksIllustration className="w-full h-[64px] sm:h-[82px]" />
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CSR_PORTAL_BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2 text-[12px] leading-[1.4] text-[#E8F9F1]"
              >
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#FFC107] shrink-0 mt-0.5"
                  strokeWidth={2.4}
                  aria-hidden="true"
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          {/* Verified Section 8 & ISO Certified Credential Card */}
          <div className="rounded-[14px] bg-white/10 border border-[#FFC107]/40 p-3 backdrop-blur-xs space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-[#FFC107] shrink-0"
                strokeWidth={2.3}
                aria-hidden="true"
              />
              <p className="font-display text-[11px] font-extrabold tracking-[0.01em] text-[#FFE082] leading-snug">
                {FOUNDATION_IDENTITY.legalIdentity}
              </p>
            </div>
            <p className="text-[11.5px] leading-relaxed text-[#E8F9F1]">
              {FOUNDATION_IDENTITY.commitmentLine} Certified under ISO 9001:2015
              (QMS) and ISO 21001:2018 (EOMS).
            </p>
          </div>
        </aside>

        {/* Sponsorship Registration Form */}
        <div className="bg-white p-4 sm:p-5">
          <div className="border-b border-[#DDEBE5] pb-3">
            <h4 className="font-display text-[16.5px] sm:text-[18.5px] font-extrabold tracking-[-0.015em] text-[#004D40] uppercase">
              CSR SPONSORSHIP – REGISTRATION
            </h4>
            <p className="text-[12px] sm:text-[12.5px] text-[#667873] mt-1 font-medium">
              Official CSR &amp; Corporate Sponsorship Portal — Give Laurels
              Foundation
            </p>
            <div
              aria-hidden="true"
              className="mt-2.5 h-1 w-16 rounded-full bg-gradient-to-r from-[#00695C] via-[#00897B] to-[#FFC107]"
            />
          </div>

          {/* Confirmed Backend Receipt Banner */}
          {confirmedReceipt ? (
            <div
              role="status"
              aria-live="polite"
              className="mt-5 rounded-[18px] bg-[#E8F9F1] border border-[#B2DFDB] p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex items-start gap-3">
                <span className="h-10 w-10 rounded-full bg-[#00695C] text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h5 className="font-display text-[16px] font-extrabold text-[#172B27]">
                    CSR Sponsorship Registration Submitted
                  </h5>
                  <p className="text-[12.5px] text-[#4A615B] leading-relaxed mt-0.5">
                    {confirmedReceipt.duplicate
                      ? 'Your registration was already recorded securely with Give Laurels Foundation of India.'
                      : 'Thank you for partnering with Give Laurels Foundation of India. Your sponsorship registration has been securely saved.'}
                  </p>
                </div>
              </div>

              <div className="rounded-[14px] bg-white border border-[#DDEBE5] p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px]">
                <div>
                  <p className="text-[#667873] font-semibold text-[11px]">
                    Reference ID
                  </p>
                  <p className="font-display font-extrabold text-[#00695C] mt-0.5">
                    {confirmedReceipt.registration.referenceCode}
                  </p>
                </div>
                <div>
                  <p className="text-[#667873] font-semibold text-[11px]">
                    Status
                  </p>
                  <p className="font-display font-bold text-[#00695C] mt-0.5">
                    {confirmedReceipt.registration.status}
                  </p>
                </div>
                <div>
                  <p className="text-[#667873] font-semibold text-[11px]">
                    Organization
                  </p>
                  <p className="font-bold text-[#172B27] mt-0.5">
                    {confirmedReceipt.registration.organizationName}
                  </p>
                </div>
                <div>
                  <p className="text-[#667873] font-semibold text-[11px]">
                    Category &amp; Contribution
                  </p>
                  <p className="font-bold text-[#172B27] mt-0.5">
                    {confirmedReceipt.registration.sponsorshipCategory} ·{' '}
                    {formatInrAmount(
                      confirmedReceipt.registration.contributionAmountInr,
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-white border border-[#B2DFDB] text-[#004D40] font-display text-[12.5px] font-bold hover:bg-[#E8F9F1] active:scale-[0.98]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Submit Another CSR Registration</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
              {/* Row 1: Sponsor / Organization Name * | Contact Person * */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-org`}
                    className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                  >
                    Sponsor / Organization Name{' '}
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
                    onChange={(e) =>
                      handleChange('organizationName', e.target.value)
                    }
                    placeholder="Enter company or organization"
                    aria-invalid={Boolean(fieldErrors.organizationName)}
                    aria-describedby={
                      fieldErrors.organizationName
                        ? `${formId}-org-err`
                        : undefined
                    }
                    className={getFieldClass('organizationName')}
                  />
                  {fieldErrors.organizationName && (
                    <p
                      id={`${formId}-org-err`}
                      role="alert"
                      className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                    >
                      {fieldErrors.organizationName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-person`}
                    className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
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
                    onChange={(e) =>
                      handleChange('contactPerson', e.target.value)
                    }
                    placeholder="Full name"
                    aria-invalid={Boolean(fieldErrors.contactPerson)}
                    aria-describedby={
                      fieldErrors.contactPerson
                        ? `${formId}-person-err`
                        : undefined
                    }
                    className={getFieldClass('contactPerson')}
                  />
                  {fieldErrors.contactPerson && (
                    <p
                      id={`${formId}-person-err`}
                      role="alert"
                      className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                    >
                      {fieldErrors.contactPerson}
                    </p>
                  )}
                </div>
              </div>

              {/* Row 2: Designation * | Mobile Number * */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-designation`}
                    className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                  >
                    Designation{' '}
                    <span className="text-[#FF6B6B]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={`${formId}-designation`}
                    type="text"
                    autoComplete="organization-title"
                    required
                    value={values.designation}
                    onChange={(e) =>
                      handleChange('designation', e.target.value)
                    }
                    placeholder="e.g. CSR Head, Managing Director"
                    aria-invalid={Boolean(fieldErrors.designation)}
                    aria-describedby={
                      fieldErrors.designation
                        ? `${formId}-designation-err`
                        : undefined
                    }
                    className={getFieldClass('designation')}
                  />
                  {fieldErrors.designation && (
                    <p
                      id={`${formId}-designation-err`}
                      role="alert"
                      className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                    >
                      {fieldErrors.designation}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-mobile`}
                    className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                  >
                    Mobile Number{' '}
                    <span className="text-[#FF6B6B]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={`${formId}-mobile`}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={values.mobileNumber}
                    onChange={(e) =>
                      handleChange('mobileNumber', e.target.value)
                    }
                    placeholder="+91 98765 43210"
                    aria-invalid={Boolean(fieldErrors.mobileNumber)}
                    aria-describedby={
                      fieldErrors.mobileNumber
                        ? `${formId}-mobile-err`
                        : undefined
                    }
                    className={getFieldClass('mobileNumber')}
                  />
                  {fieldErrors.mobileNumber && (
                    <p
                      id={`${formId}-mobile-err`}
                      role="alert"
                      className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                    >
                      {fieldErrors.mobileNumber}
                    </p>
                  )}
                </div>
              </div>

              {/* Row 3: Email Address * */}
              <div>
                <label
                  htmlFor={`${formId}-email`}
                  className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                >
                  Email Address{' '}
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
                  value={values.emailAddress}
                  onChange={(e) => handleChange('emailAddress', e.target.value)}
                  placeholder="official.name@company.com"
                  aria-invalid={Boolean(fieldErrors.emailAddress)}
                  aria-describedby={
                    fieldErrors.emailAddress ? `${formId}-email-err` : undefined
                  }
                  className={getFieldClass('emailAddress')}
                />
                {fieldErrors.emailAddress && (
                  <p
                    id={`${formId}-email-err`}
                    role="alert"
                    className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                  >
                    {fieldErrors.emailAddress}
                  </p>
                )}
              </div>

              {/* Row 4: Organization Address * */}
              <div>
                <label
                  htmlFor={`${formId}-address`}
                  className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                >
                  Organization Address{' '}
                  <span className="text-[#FF6B6B]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id={`${formId}-address`}
                  type="text"
                  autoComplete="street-address"
                  required
                  value={values.organizationAddress}
                  onChange={(e) =>
                    handleChange('organizationAddress', e.target.value)
                  }
                  placeholder="Building, street, city, state & PIN code"
                  aria-invalid={Boolean(fieldErrors.organizationAddress)}
                  aria-describedby={
                    fieldErrors.organizationAddress
                      ? `${formId}-address-err`
                      : undefined
                  }
                  className={getFieldClass('organizationAddress')}
                />
                {fieldErrors.organizationAddress && (
                  <p
                    id={`${formId}-address-err`}
                    role="alert"
                    className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                  >
                    {fieldErrors.organizationAddress}
                  </p>
                )}
              </div>

              {/* Row 5: Sponsorship Category * | Sponsorship Contribution (₹) * */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${formId}-category`}
                    className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                  >
                    Sponsorship Category{' '}
                    <span className="text-[#FF6B6B]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id={`${formId}-category`}
                    value={values.sponsorshipCategory}
                    onChange={(e) =>
                      handleChange(
                        'sponsorshipCategory',
                        e.target.value as CsrSponsorshipCategory,
                      )
                    }
                    aria-invalid={Boolean(fieldErrors.sponsorshipCategory)}
                    className={getFieldClass('sponsorshipCategory')}
                  >
                    {CSR_SPONSORSHIP_CATEGORY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.sponsorshipCategory && (
                    <p
                      role="alert"
                      className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                    >
                      {fieldErrors.sponsorshipCategory}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-contribution`}
                    className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                  >
                    Sponsorship Contribution (₹){' '}
                    <span className="text-[#FF6B6B]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#00695C]"
                    >
                      <IndianRupee className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    <input
                      id={`${formId}-contribution`}
                      type="text"
                      inputMode="numeric"
                      required
                      value={values.contributionAmount}
                      onChange={(e) =>
                        handleChange('contributionAmount', e.target.value)
                      }
                      placeholder="e.g. 100000"
                      aria-invalid={Boolean(fieldErrors.contributionAmount)}
                      aria-describedby={
                        fieldErrors.contributionAmount
                          ? `${formId}-contribution-err`
                          : undefined
                      }
                      className={`${getFieldClass('contributionAmount')} pl-8 tabular-nums`}
                    />
                  </div>
                  {parsedContributionPreview && !fieldErrors.contributionAmount && (
                    <p className="mt-1 text-[11px] font-semibold text-[#00695C]">
                      Amount: {parsedContributionPreview}
                    </p>
                  )}
                  {fieldErrors.contributionAmount && (
                    <p
                      id={`${formId}-contribution-err`}
                      role="alert"
                      className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                    >
                      {fieldErrors.contributionAmount}
                    </p>
                  )}
                </div>
              </div>

              {/* Row 6: Message / Sponsorship Proposal * */}
              <div>
                <label
                  htmlFor={`${formId}-proposal`}
                  className="block font-display text-[12px] font-bold text-[#172B27] mb-1"
                >
                  Message / Sponsorship Proposal{' '}
                  <span className="text-[#FF6B6B]" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id={`${formId}-proposal`}
                  rows={4}
                  required
                  value={values.sponsorshipProposal}
                  onChange={(e) =>
                    handleChange('sponsorshipProposal', e.target.value)
                  }
                  placeholder="Share your CSR objectives, preferred initiatives, expected timelines, or sponsorship proposal..."
                  aria-invalid={Boolean(fieldErrors.sponsorshipProposal)}
                  aria-describedby={
                    fieldErrors.sponsorshipProposal
                      ? `${formId}-proposal-err`
                      : undefined
                  }
                  className={`${getFieldClass('sponsorshipProposal')} min-h-[104px] resize-y`}
                />
                {fieldErrors.sponsorshipProposal && (
                  <p
                    id={`${formId}-proposal-err`}
                    role="alert"
                    className="mt-1 text-[11px] font-semibold text-[#DC2626]"
                  >
                    {fieldErrors.sponsorshipProposal}
                  </p>
                )}
              </div>

              {/* Server / Validation Error Alert */}
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-[12px] text-[#991B1B]"
                >
                  <AlertCircle
                    className="h-4 w-4 shrink-0 mt-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Submit Button: Official Deep Teal Gradient */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-[14px] bg-gradient-to-r from-[#00796B] via-[#00695C] to-[#004D40] text-white font-display text-[14px] font-extrabold tracking-[0.01em] shadow-[0_14px_28px_-10px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.985] disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Submitting CSR Sponsorship...</span>
                  </>
                ) : (
                  <>
                    <span>Submit CSR Sponsorship</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
