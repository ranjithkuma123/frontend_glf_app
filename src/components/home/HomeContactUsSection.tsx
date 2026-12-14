import React, { useEffect, useId, useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  WifiOff,
} from 'lucide-react';
import {
  CONTACT_OFFICES,
  CONTACT_PHONES,
  CONTACT_US_COPY,
  type ContactOfficeItem,
} from '../../data/contact.ts';
import { ContactMessageForm } from './ContactMessageForm.tsx';
import {
  ContactHeroIllustration,
  EmailEnvelopeCartoonIcon,
  MapLocationPinCartoonIcon,
  OfficeBuildingCartoonIcon,
  PhoneHandsetCartoonIcon,
} from './icons/index.ts';

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy fallback below
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function buildWhatsAppUrlFromTel(telHref: string): string {
  const digits = telHref.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}`;
}

interface OfficeAddressCardProps {
  office: ContactOfficeItem;
  copied: boolean;
  onCopy: (office: ContactOfficeItem) => void;
}

const OfficeAddressCard: React.FC<OfficeAddressCardProps> = ({
  office,
  copied,
  onCopy,
}) => {
  const uid = useId().replace(/:/g, '');
  const isRegistered = office.id === 'registered-office';
  const Icon = isRegistered ? MapPin : Building2;

  return (
    <article className="animate-screen-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_32px_-16px_rgba(0,105,92,0.18)] transition-all duration-200 hover:border-[#B7DFD1]">
      {/* Soft Curved Bottom Decorative Wave (Violet for HQ, Cyan/Blue for Registered) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 380 42"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-9 w-full"
      >
        <defs>
          <linearGradient id={`off-w-${uid}`} x1="0" y1="0" x2="1" y2="0">
            {isRegistered ? (
              <>
                <stop offset="0%" stopColor="#E6F5F3" stopOpacity="0.2" />
                <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.58" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#E8F9F1" stopOpacity="0.25" />
                <stop offset="55%" stopColor="#80CBC4" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#00897B" stopOpacity="0.56" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M118 42 C 194 20, 276 34, 380 6 L 380 42 Z"
          fill={`url(#off-w-${uid})`}
        />
      </svg>

      {/* Main Content + Right-Side 2D Cartoon Office / Map Illustration */}
      <div className="relative z-10 flex items-start justify-between gap-2.5 sm:gap-4">
        <div className="min-w-0 flex-1">
          {/* Header Row */}
          <div className="flex items-start gap-2.5">
            <span
              className={`h-10 w-10 sm:h-11 sm:w-11 rounded-[14px] flex items-center justify-center shrink-0 border ${
                isRegistered
                  ? 'bg-[#E6F5F3] text-[#2563EB] border-[#BFDBFE]'
                  : 'bg-[#E8F9F1] text-[#00695C] border-[#B7DFD1]'
              }`}
              aria-hidden="true"
            >
              <Icon className="h-5 w-5" strokeWidth={2.1} />
            </span>

            <div className="min-w-0 flex-1">
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full font-display text-[10px] font-extrabold tracking-[0.08em] uppercase leading-tight ${
                  isRegistered
                    ? 'bg-[#E6F5F3] text-[#2563EB]'
                    : 'bg-[#E8F9F1] text-[#00695C]'
                }`}
              >
                {isRegistered ? 'REGISTERED ADDRESS' : 'HEADQUARTERS'}
              </span>
              <h3 className="font-display text-[16px] sm:text-[17px] font-extrabold leading-snug text-[#172B27] mt-1">
                {office.heading}
              </h3>
            </div>
          </div>

          {/* Address with Location Pin */}
          <div className="mt-2.5 flex items-start gap-2">
            <MapPin
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                isRegistered ? 'text-[#2563EB]' : 'text-[#00695C]'
              }`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <p className="text-[12px] sm:text-[12.5px] font-medium leading-[1.55] text-[#172B27] break-words">
              {office.address}
            </p>
          </div>
        </div>

        {/* Right-Side 2D Cartoon Illustration */}
        <div className="hidden min-[360px]:flex h-[74px] w-[90px] sm:h-[90px] sm:w-[114px] shrink-0 items-center justify-center self-center">
          {isRegistered ? (
            <MapLocationPinCartoonIcon className="h-full w-full" />
          ) : (
            <OfficeBuildingCartoonIcon className="h-full w-full" />
          )}
        </div>
      </div>

      {/* Copy Address Action */}
      <div className="relative z-10 mt-3.5 flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => onCopy(office)}
          aria-label={`Copy ${office.heading} address`}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full font-display text-[12px] sm:text-[12.5px] font-bold transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
            copied
              ? 'bg-[#10B981] text-white shadow-[0_8px_18px_-6px_rgba(16,185,129,0.55)]'
              : 'bg-[#E8F9F1] text-[#004D40] hover:bg-[#C5E6D9]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              <span>Address Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>Copy Address</span>
            </>
          )}
        </button>

        {copied && (
          <span
            role="status"
            aria-live="polite"
            className="text-[11.5px] font-semibold text-[#10B981]"
          >
            Copied to clipboard
          </span>
        )}
      </div>
    </article>
  );
};

/**
 * Redesigned "Contact Us" section featuring:
 * - Full-width purple/pink Contact Us hero banner with 2D cartoon envelope,
 *   cyan phone handset, chat bubble, and floating paper plane
 * - Administrative Office (Headquarters, violet accent) & Registered Office
 *   (blue/cyan accent) cards with 2D cartoon artwork and Copy Address buttons
 * - Phone card with per-number Call & WhatsApp pill buttons + full-width
 *   Chat on WhatsApp button
 * - Email card with pink accent, 2D cartoon '@' envelope, selectable email,
 *   and violet gradient Send Email action
 * - Verified Find Our Location map preview (17.441746, 78.373897) & Directions
 * - Existing Send Us a Message inquiry form
 */
export const HomeContactUsSection: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const [copiedOfficeId, setCopiedOfficeId] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOffline(false);
      setMapFailed(false);
    };
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleCopyOfficeAddress = async (office: ContactOfficeItem) => {
    const success = await copyTextToClipboard(office.address);
    if (success) {
      setCopiedOfficeId(office.id);
      window.setTimeout(() => {
        setCopiedOfficeId((current) =>
          current === office.id ? null : current,
        );
      }, 2400);
    }
  };

  return (
    <section aria-label="Contact Us" className="space-y-4">
      {/* 1. Full-Width Purple Contact Us Hero Banner */}
      <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(125deg,#004D40_0%,#00695C_46%,#00796B_82%,#00796B_100%)] p-4 sm:p-5 text-white ring-1 ring-inset ring-white/20 shadow-[0_18px_40px_-14px_rgba(0,105,92,0.52)]">
        {/* Soft Pink & Cyan Ambient Lighting + Translucent Circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0"
          style={{
            background:
              'radial-gradient(56% 85% at 96% 18%, rgba(255,107,107,0.42) 0%, rgba(0,105,92,0) 68%), radial-gradient(48% 72% at 14% 96%, rgba(6,182,212,0.28) 0%, rgba(0,105,92,0) 66%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-10 left-1/3 h-28 w-28 rounded-full bg-white/10 blur-xl"
        />

        {/* Decorative Pink & Lavender Bottom Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 56"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-10 w-full"
        >
          <defs>
            <linearGradient id={`ct-hero-w1-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00897B" stopOpacity="0.45" />
              <stop offset="48%" stopColor="#FF6B6B" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#00897B" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M0 32 C 95 54, 175 18, 285 38 C 345 48, 390 26, 420 18 L 420 56 L 0 56 Z"
            fill={`url(#ct-hero-w1-${uid})`}
          />
        </svg>

        {/* Left Text Copy (safely spaced left of the cartoon cluster) */}
        <div className="relative z-10 pr-[112px] min-[390px]:pr-[128px] sm:pr-[168px]">
          <h2 className="font-display text-[20px] sm:text-[23px] font-extrabold leading-[1.15] tracking-[-0.02em] text-white inline-block">
            {CONTACT_US_COPY.heading}
          </h2>
          {/* Signature Curved Amber Accent Underline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 88 8"
            className="block w-16 sm:w-20 h-2 mt-0.5"
          >
            <path
              d="M2 5.5C24 2 58 2 86 5"
              stroke="#F59E0B"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <p className="text-[11.5px] sm:text-[12.5px] leading-[1.5] text-[#E8F9F1]/95 mt-2">
            {CONTACT_US_COPY.subtitle}
          </p>
        </div>

        {/* Right-Side 2D Cartoon Envelope, Cyan Handset, Chat Bubble & Paper Plane */}
        <div className="pointer-events-none select-none absolute -right-1 bottom-0.5 sm:right-2 sm:top-1/2 sm:-translate-y-1/2 z-10 h-[84px] w-[120px] min-[390px]:h-[94px] min-[390px]:w-[136px] sm:h-[108px] sm:w-[166px]">
          <ContactHeroIllustration className="h-full w-full" />
        </div>
      </div>

      {/* 2. Administrative Office (Headquarters) & Registered Office Cards */}
      <div className="space-y-3.5">
        {CONTACT_OFFICES.map((office) => (
          <OfficeAddressCard
            key={office.id}
            office={office}
            copied={copiedOfficeId === office.id}
            onCopy={(item) => void handleCopyOfficeAddress(item)}
          />
        ))}
      </div>

      {/* 3. Phone & WhatsApp Contact Card */}
      <article className="animate-screen-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_32px_-16px_rgba(0,105,92,0.18)]">
        {/* Soft Upper-Right Pink-to-Lavender Ribbon Accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 56"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute top-0 right-0 h-14 w-48"
        >
          <defs>
            <linearGradient id={`ph-rib-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF0F0" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#FF6B6B" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#E8F9F1" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M40 0 C 96 42, 162 12, 220 34 L 220 0 Z"
            fill={`url(#ph-rib-${uid})`}
          />
        </svg>

        {/* Header with Phone Icon + Title + Cartoon Handset */}
        <div className="relative z-10 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span
              className="h-11 w-11 rounded-[14px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Phone className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[16.5px] font-extrabold leading-snug text-[#172B27]">
                {CONTACT_US_COPY.phoneHeading}
              </h3>
              <p className="text-[12px] text-[#526B65] leading-snug mt-0.5">
                Tap a number to call directly or message us on WhatsApp.
              </p>
            </div>
          </div>

          <div className="hidden min-[360px]:block h-12 w-14 shrink-0">
            <PhoneHandsetCartoonIcon className="h-full w-full" />
          </div>
        </div>

        {/* Individual Rounded Horizontal Rows for Each Number with Call + WhatsApp Actions */}
        <div className="relative z-10 mt-3.5 space-y-2.5">
          {CONTACT_PHONES.map((phone) => {
            const waHref = buildWhatsAppUrlFromTel(phone.telHref);
            return (
              <div
                key={phone.telHref}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] bg-[#F2FBF7] border border-[#DDEBE5] px-3 py-2.5"
              >
                <a
                  href={phone.telHref}
                  aria-label={`Dial ${phone.display}`}
                  className="inline-flex items-center gap-2 min-w-0 text-[#172B27] hover:text-[#00695C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] rounded-lg"
                >
                  <Phone
                    className="h-4 w-4 text-[#00695C] shrink-0"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span className="font-display text-[14px] sm:text-[14.5px] font-extrabold tracking-tight tabular-nums whitespace-nowrap">
                    {phone.display}
                  </span>
                </a>

                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={phone.telHref}
                    aria-label={`Call ${phone.display}`}
                    className="inline-flex items-center justify-center gap-1 min-h-[36px] px-3 py-1.5 rounded-full bg-white border border-[#B7DFD1] text-[#00695C] font-display text-[11.5px] font-bold shadow-[0_4px_10px_-6px_rgba(0,105,92,0.3)] transition-all duration-150 hover:bg-[#E8F9F1] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                    <span>Call</span>
                  </a>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${phone.display}`}
                    className="inline-flex items-center justify-center gap-1 min-h-[36px] px-3 py-1.5 rounded-full bg-white border border-[#10B981]/45 text-[#059669] font-display text-[11.5px] font-bold shadow-[0_4px_10px_-6px_rgba(16,185,129,0.28)] transition-all duration-150 hover:bg-[#DDF8EC] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#10B981]" strokeWidth={2.2} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full-Width Chat on WhatsApp Action */}
        <a
          href={CONTACT_US_COPY.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp with Give Laurels Foundation of India"
          className="relative z-10 mt-3 w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-[16px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-bold transition-all duration-150 hover:bg-[#C5E6D9] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <MessageCircle className="h-4 w-4 shrink-0 text-[#00695C]" strokeWidth={2.2} aria-hidden="true" />
          <span>{CONTACT_US_COPY.whatsappLabel}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={2.1} aria-hidden="true" />
        </a>
      </article>

      {/* 4. Email Contact Card (Pink Accent + 2D Cartoon Envelope) */}
      <article className="animate-screen-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_32px_-16px_rgba(0,105,92,0.18)]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span
              className="h-11 w-11 rounded-[14px] bg-[#FFF0F0] border border-[#FFD6D6] text-[#FF6B6B] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Mail className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[16.5px] font-extrabold leading-snug text-[#172B27]">
                {CONTACT_US_COPY.emailHeading}
              </h3>
              <a
                href={CONTACT_US_COPY.emailHref}
                className="mt-0.5 inline-block font-display text-[13px] sm:text-[13.5px] font-bold text-[#00695C] hover:text-[#004D40] underline decoration-[#80CBC4] underline-offset-2 break-all select-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                {CONTACT_US_COPY.emailAddress}
              </a>
            </div>
          </div>

          <div className="hidden min-[340px]:block h-[60px] w-[78px] sm:h-[68px] sm:w-[90px] shrink-0">
            <EmailEnvelopeCartoonIcon className="h-full w-full" />
          </div>
        </div>

        <a
          href={CONTACT_US_COPY.emailHref}
          aria-label={`Send email to ${CONTACT_US_COPY.emailAddress}`}
          className="mt-3.5 w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-[16px] bg-gradient-to-r from-[#1B9C8A] via-[#00796B] to-[#00897B] text-white font-display text-[13.5px] font-bold shadow-[0_12px_24px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <Mail className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{CONTACT_US_COPY.emailButtonLabel}</span>
        </a>
      </article>

      {/* 5. Verified Find Our Location Map Preview & Directions */}
      <article className="animate-screen-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_32px_-16px_rgba(0,105,92,0.18)]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-10 w-10 rounded-[14px] bg-[#E6F5F3] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Navigation className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[16px] font-extrabold leading-snug text-[#172B27]">
                Find Our Location
              </h3>
              <p className="text-[11px] font-medium text-[#667873] tabular-nums">
                17.441746, 78.373897 · Madhapur, Hyderabad
              </p>
            </div>
          </div>

          <a
            href={CONTACT_US_COPY.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Get Directions to Give Laurels Foundation of India on Google Maps"
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[12px] sm:text-[12.5px] font-bold transition-colors duration-150 hover:bg-[#C5E6D9] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span>{CONTACT_US_COPY.directionsLabel}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Embedded Verified Google Maps Preview */}
        <div className="mt-3.5 relative overflow-hidden rounded-[18px] border border-[#DDEBE5] bg-[#F5FBF8] h-[220px]">
          {isOffline || mapFailed ? (
            <div className="h-full w-full flex flex-col items-center justify-center text-center p-5">
              <span
                className="h-11 w-11 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center"
                aria-hidden="true"
              >
                <WifiOff className="h-5 w-5" strokeWidth={2} />
              </span>
              <p className="font-display text-[14px] font-bold text-[#172B27] mt-2.5">
                Interactive map preview is unavailable
              </p>
              <p className="text-[12px] text-[#667873] mt-1 max-w-[260px]">
                Open Google Maps directly for turn-by-turn directions to our
                Hyderabad office.
              </p>
              <a
                href={CONTACT_US_COPY.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#00695C] text-white font-display text-[12.5px] font-bold hover:bg-[#004D40]"
              >
                <span>{CONTACT_US_COPY.directionsLabel} ↗</span>
              </a>
            </div>
          ) : (
            <>
              {!mapLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F5FBF8] text-[#667873] gap-2 pointer-events-none"
                >
                  <MapPin className="h-5 w-5 text-[#00695C]" strokeWidth={2} />
                  <span className="text-[12px] font-medium">
                    Loading Hyderabad office map...
                  </span>
                </div>
              )}
              <iframe
                src={CONTACT_US_COPY.mapEmbedUrl}
                title="Give Laurels Foundation of India Administrative Office Map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                onLoad={() => setMapLoaded(true)}
                onError={() => setMapFailed(true)}
                className="w-full h-full border-0"
              />
            </>
          )}
        </div>
      </article>

      {/* 6. Existing Send Us a Message Inquiry Form */}
      <ContactMessageForm />
    </section>
  );
};
