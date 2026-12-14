import React, { useId, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  FileText,
  GraduationCap,
  Hash,
  Info,
  MousePointerClick,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';
import {
  ISO_CERTIFICATIONS,
  ISO_CERTIFICATIONS_COPY,
  type IsoCertificationRecord,
} from '../../data/isoCertifications.ts';
import type { InAppBrowserRequest } from '../../services/inAppBrowserPolicy.ts';
import {
  IsoHeroCertificateCluster,
  IsoHeroMedalIcon,
  IsoRosetteBadge,
} from './icons/index.ts';
import { IsoCertificatePreviewModal } from './IsoCertificatePreviewModal.tsx';

export interface HomeIsoCertificationsSectionProps {
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

interface IsoCertificationCardProps {
  certificate: IsoCertificationRecord;
  onInspectPreview: (certificate: IsoCertificationRecord) => void;
  onOpenPdf: (certificate: IsoCertificationRecord) => void;
  pdfMissingMessage: string | null;
}

const IsoCertificationCard: React.FC<IsoCertificationCardProps> = ({
  certificate,
  onInspectPreview,
  onOpenPdf,
  pdfMissingMessage,
}) => {
  const uid = useId().replace(/:/g, '');
  const [imageFailed, setImageFailed] = useState(false);
  const [sealFailed, setSealFailed] = useState(false);

  const hasLivePreview = Boolean(certificate.imageUrl) && !imageFailed;
  const hasLiveSeal = Boolean(certificate.sealUrl) && !sealFailed;

  const isEoms = certificate.accent === 'blue';

  const previewSurfaceClass = isEoms
    ? 'bg-gradient-to-br from-[#F4F9FF] via-[#F9FBFF] to-[#EAF5FF] border-[#D6E9FF]'
    : 'bg-gradient-to-br from-[#F2FBF7] via-[#F2FBF7] to-[#E8F9F1] border-[#D6ECE3]';

  const shieldBoxClass = isEoms
    ? 'bg-[#E6F5F3] text-[#00695C] border border-[#BFDBFE]'
    : 'bg-[#E8F9F1] text-[#00695C] border border-[#B7DFD1]';

  return (
    <article className="animate-screen-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-16px_rgba(0,105,92,0.18)] transition-all duration-200 hover:border-[#B7DFD1] hover:shadow-[0_18px_40px_-14px_rgba(0,105,92,0.22)]">
      {/* 1. Card Header: Category Pill + ★ ISO Certified Pill + Title & Subtitle */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E8F9F1] text-[#00695C] font-display text-[10px] sm:text-[10.5px] font-extrabold tracking-[0.07em] leading-none">
          {certificate.categoryLabel}
        </span>

        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[10.5px] font-extrabold leading-none whitespace-nowrap shrink-0">
          {certificate.certifiedLabel}
        </span>
      </div>

      <div className="mt-2">
        <h3 className="font-display text-[18px] sm:text-[19.5px] font-extrabold leading-snug tracking-[-0.02em] text-[#172B27]">
          {certificate.heading}
        </h3>
        <p className="text-[12.5px] sm:text-[13px] font-medium text-[#526B65] mt-0.5 leading-snug">
          {certificate.title}
        </p>
      </div>

      {/* 2. Interactive Certificate Preview Panel (Tap anywhere or zoom icon to inspect PDF) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onInspectPreview(certificate)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onInspectPreview(certificate);
          }
        }}
        aria-label={`Inspect ${certificate.heading} certificate preview and zoom`}
        className={`group relative mt-3.5 overflow-hidden rounded-[20px] border p-3.5 cursor-pointer transition-all duration-150 hover:border-[#80CBC4] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${previewSurfaceClass}`}
      >
        {/* Subtle Curved Wave Decoration along Preview Bottom-Right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 44"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-9 w-full"
        >
          <defs>
            <linearGradient id={`prev-wave-${uid}`} x1="0" y1="0" x2="1" y2="0">
              {isEoms ? (
                <>
                  <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.54" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#B7DFD1" stopOpacity="0.22" />
                  <stop offset="55%" stopColor="#80CBC4" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00897B" stopOpacity="0.48" />
                </>
              )}
            </linearGradient>
          </defs>
          <path
            d="M128 44 C 194 26, 266 36, 360 10 L 360 44 Z"
            fill={`url(#prev-wave-${uid})`}
          />
        </svg>

        {/* Optional Hosted Official Certificate Image Preview */}
        {hasLivePreview && (
          <div className="relative z-10 mb-3 rounded-xl overflow-hidden bg-white border border-[#DDEBE5] p-2">
            <img
              src={certificate.imageUrl}
              alt={`${certificate.heading} — ${certificate.title}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-auto max-h-[190px] object-contain mx-auto"
            />
          </div>
        )}

        {/* Preview Content Row: Shield + Standard + Number | Gold Seal + Zoom Icon */}
        <div className="relative z-10 flex items-center justify-between gap-2.5">
          {/* Left Identity & Tap Hint */}
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span
                className={`h-11 w-11 sm:h-12 sm:w-12 rounded-[14px] flex items-center justify-center shrink-0 shadow-[0_6px_14px_-8px_rgba(0,105,92,0.3)] ${shieldBoxClass}`}
                aria-hidden="true"
              >
                {isEoms ? (
                  <span className="relative inline-flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6 text-[#00695C]/25 fill-[#00695C]/15" strokeWidth={2} />
                    <GraduationCap
                      className="h-3.5 w-3.5 text-[#00695C] absolute"
                      strokeWidth={2.4}
                    />
                  </span>
                ) : (
                  <ShieldCheck className="h-6 w-6" strokeWidth={2.2} />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-display text-[14.5px] sm:text-[15px] font-extrabold text-[#172B27] leading-tight tabular-nums">
                  {certificate.standardCode}
                </p>
                <p className="text-[11px] sm:text-[11.5px] font-medium text-[#49635D] mt-0.5 break-all tabular-nums leading-snug">
                  Certificate No: {certificate.certificateNumber}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-bold text-[#00695C] group-hover:text-[#004D40] transition-colors">
              <MousePointerClick className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>{ISO_CERTIFICATIONS_COPY.previewTapHint}</span>
            </div>
          </div>

          {/* Subtle Vertical Divider + Seal / Gold Medallion + Zoom Button */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#DDEBE5]/90 shrink-0">
            {hasLiveSeal ? (
              <img
                src={certificate.sealUrl}
                alt={`${certificate.standardCode} official seal`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setSealFailed(true)}
                className="h-14 w-auto object-contain shrink-0"
              />
            ) : (
              <div className="h-[70px] w-[78px] sm:h-[82px] sm:w-[92px] shrink-0 -my-2">
                <IsoRosetteBadge
                  variant={isEoms ? 'eoms' : 'qms'}
                  standardCode={certificate.standardCode}
                  className="h-full w-full"
                />
              </div>
            )}

            <span
              aria-hidden="true"
              className="h-9 w-9 rounded-xl bg-white border border-[#DDEBE5] text-[#00695C] shadow-[0_6px_14px_-6px_rgba(0,105,92,0.28)] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 group-hover:border-[#B7DFD1]"
            >
              <ZoomIn className="h-4 w-4" strokeWidth={2.2} />
            </span>
          </div>
        </div>
      </div>

      {/* 3. Verified 4-Row Certificate Details Table */}
      <dl className="mt-3.5 rounded-[18px] bg-[#F2FBF7] border border-[#DDEBE5] divide-y divide-[#DDEBE5] px-3.5">
        <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
          <dt className="flex items-center gap-2 text-[#49635D] font-medium shrink-0">
            <ShieldCheck className="h-4 w-4 text-[#00695C] shrink-0" strokeWidth={2.1} aria-hidden="true" />
            <span>Certification</span>
          </dt>
          <dd className="font-display font-extrabold text-[#172B27] text-right tabular-nums">
            {certificate.standardCode}
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
          <dt className="flex items-center gap-2 text-[#49635D] font-medium shrink-0">
            <Hash className="h-4 w-4 text-[#00695C] shrink-0" strokeWidth={2.1} aria-hidden="true" />
            <span>Certificate No</span>
          </dt>
          <dd className="font-display font-extrabold text-[#172B27] text-right break-all tabular-nums">
            {certificate.certificateNumber}
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
          <dt className="flex items-center gap-2 text-[#49635D] font-medium shrink-0">
            <Calendar className="h-4 w-4 text-[#00695C] shrink-0" strokeWidth={2.1} aria-hidden="true" />
            <span>Issue Date</span>
          </dt>
          <dd className="font-display font-extrabold text-[#172B27] text-right tabular-nums">
            {certificate.issueDate}
          </dd>
        </div>

        <div className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]">
          <dt className="flex items-center gap-2 text-[#49635D] font-medium shrink-0">
            <Calendar className="h-4 w-4 text-[#00695C] shrink-0" strokeWidth={2.1} aria-hidden="true" />
            <span>Valid Until</span>
          </dt>
          <dd className="font-display font-extrabold text-[#172B27] text-right tabular-nums">
            {certificate.validUntil}
          </dd>
        </div>
      </dl>

      {/* 4. Full-Width Violet-to-Purple Gradient PDF Button */}
      <button
        type="button"
        onClick={() => onOpenPdf(certificate)}
        className="group relative mt-4 w-full overflow-hidden inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-[16px] bg-gradient-to-r from-[#1B9C8A] via-[#00796B] to-[#00796B] text-white font-display text-[13.5px] font-bold shadow-[0_12px_24px_-8px_rgba(0,105,92,0.56)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
      >
        {/* Decorative Pink-Lavender Curved Glow Highlight on Right End */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-4 -bottom-5 h-14 w-32 rounded-full bg-gradient-to-l from-[#FF6B6B]/55 via-[#B7DFD1]/35 to-transparent blur-sm"
        />
        <FileText className="relative z-10 h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
        <span className="relative z-10">{ISO_CERTIFICATIONS_COPY.viewPdfLabel}</span>
        <ArrowRight
          className="relative z-10 h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
          strokeWidth={2.4}
          aria-hidden="true"
        />
      </button>

      {pdfMissingMessage && (
        <div
          role="status"
          className="mt-3 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] p-3 flex items-start gap-2.5"
        >
          <Info
            className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
            strokeWidth={2.1}
            aria-hidden="true"
          />
          <p className="text-[12px] leading-relaxed text-[#172B27]">
            {pdfMissingMessage}
          </p>
        </div>
      )}
    </article>
  );
};

/**
 * Redesigned "Our ISO Certifications" section featuring:
 * - Full-width deep violet & magenta ISO Hero Banner with gold star medal,
 *   decorative ISO certificate artwork, graduation cap, books, & gold laurels
 * - ISO 9001:2015 (QMS) and ISO 21001:2018 (EOMS) white cards with lavender
 *   & cyan-accented interactive preview panels, gold laurel certification
 *   seals, verified 4-row metadata tables, and in-app official PDF viewing
 */
export const HomeIsoCertificationsSection: React.FC<
  HomeIsoCertificationsSectionProps
> = ({ onOpenInAppBrowser }) => {
  const uid = useId().replace(/:/g, '');
  const [previewCertificate, setPreviewCertificate] =
    useState<IsoCertificationRecord | null>(null);
  const [missingPdfCertId, setMissingPdfCertId] = useState<string | null>(null);

  const handleOpenPdf = (certificate: IsoCertificationRecord) => {
    if (!certificate.pdfUrl) {
      setMissingPdfCertId(certificate.id);
      return;
    }

    setMissingPdfCertId(null);
    setPreviewCertificate(null);
    onOpenInAppBrowser({
      url: certificate.pdfUrl,
      title: `${certificate.standardCode} Certificate (PDF)`,
      programId: 'iso-certification',
      allowInAppDownload: true,
      downloadFileName: certificate.expectedPdfFilename,
    });
  };

  return (
    <>
      <section aria-label="Our ISO Certifications" className="space-y-4">
        {/* Premium Full-Width ISO Certifications Hero Banner */}
        <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(125deg,#004D40_0%,#00695C_44%,#00796B_78%,#00897B_100%)] p-4 sm:p-5 text-white ring-1 ring-inset ring-white/20 shadow-[0_18px_40px_-14px_rgba(0,105,92,0.52)]">
          {/* Magenta / Pink & Luminous Cyan Ambient Lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0"
            style={{
              background:
                'radial-gradient(58% 85% at 96% 18%, rgba(255,107,107,0.46) 0%, rgba(0,105,92,0) 70%), radial-gradient(46% 70% at 8% 12%, rgba(0,105,92,0.34) 0%, rgba(0,105,92,0) 68%)',
            }}
          />

          {/* Flowing Gold & Purple Decorative Bottom Waves */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 62"
            preserveAspectRatio="none"
            className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-11 w-full"
          >
            <defs>
              <linearGradient id={`iso-hero-w1-${uid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00897B" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#FF6B6B" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#00695C" stopOpacity="0.55" />
              </linearGradient>
              <linearGradient id={`iso-hero-gold-${uid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#FF6B6B" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#00897B" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <path
              d="M0 30 C 90 56, 175 18, 285 38 C 345 48, 390 28, 420 20 L 420 62 L 0 62 Z"
              fill={`url(#iso-hero-w1-${uid})`}
            />
            <path
              d="M175 62 C 230 34, 290 36, 375 56 L 420 62 Z"
              fill={`url(#iso-hero-gold-${uid})`}
            />
          </svg>

          {/* Foreground Banner Content: Left Gold Medal + Center Copy + Right Certificate/Books Cluster */}
          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3.5 pr-[96px] min-[390px]:pr-[112px] sm:pr-[152px]">
            <div className="h-[52px] w-[44px] sm:h-[64px] sm:w-[54px] shrink-0">
              <IsoHeroMedalIcon className="h-full w-full" />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[17px] sm:text-[20px] font-extrabold leading-[1.18] tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,77,64,0.3)]">
                {ISO_CERTIFICATIONS_COPY.heading}
              </h2>
              <p className="text-[11px] sm:text-[12.5px] leading-[1.46] text-[#E8F9F1]/95 mt-1">
                {ISO_CERTIFICATIONS_COPY.description}
              </p>
            </div>
          </div>

          {/* Right-Side ISO Certificate, Graduation Cap, Books & Gold Laurels Artwork */}
          <div className="pointer-events-none select-none absolute -right-1 bottom-0.5 sm:right-2 sm:top-1/2 sm:-translate-y-1/2 z-10 h-[78px] w-[108px] min-[390px]:h-[86px] min-[390px]:w-[122px] sm:h-[104px] sm:w-[156px]">
            <IsoHeroCertificateCluster className="h-full w-full" />
          </div>
        </div>

        {/* Vertically Stacked Certification Cards */}
        <div className="space-y-4">
          {ISO_CERTIFICATIONS.map((certificate) => (
            <IsoCertificationCard
              key={certificate.id}
              certificate={certificate}
              onInspectPreview={setPreviewCertificate}
              onOpenPdf={handleOpenPdf}
              pdfMissingMessage={
                missingPdfCertId === certificate.id
                  ? `The official ${certificate.standardCode} PDF (${certificate.expectedPdfFilename}) is not yet attached or configured at a production HTTPS URL.`
                  : null
              }
            />
          ))}
        </div>
      </section>

      <IsoCertificatePreviewModal
        certificate={previewCertificate}
        onClose={() => setPreviewCertificate(null)}
        onOpenPdf={handleOpenPdf}
      />
    </>
  );
};
