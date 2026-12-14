import React, { useState } from 'react';
import {
  AlertCircle,
  Edit3,
  GraduationCap,
  Info,
  RefreshCw,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import type {
  GtstResourceOutcome,
  GtstStudentProfile,
} from '../../services/gtstDashboardService.ts';
import type { GtstDashboardScreen } from '../../types/foundation.ts';
import {
  GtstPersonalFieldIcon,
  GtstProfileBottomArtwork,
  GtstProfileHeaderCartoonIcon,
} from './GtstDashboardArtwork.tsx';

const STUDENT_BOY_IMAGE =
  '/src/assets/images/gtst_student_boy_1797230566398.jpg';
const STUDENT_GIRL_IMAGE =
  '/src/assets/images/gtst_student_girl_1797230562717.jpg';

export interface GtstStudentProfileSectionProps {
  profile: GtstStudentProfile | null;
  profileOutcome: GtstResourceOutcome<GtstStudentProfile>;
  loading: boolean;
  studentName: string;
  canEditProfile: boolean;
  personalInfoFields: Array<{ label: string; value: string }>;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onRefresh: () => void;
}

/**
 * Premium GTST+ Student Profile screen body.
 * Preserves 100% of existing authenticated backend fields, masking,
 * notices, and Edit Profile navigation while delivering the lavender/violet
 * visual redesign with animated 2D educational artwork.
 */
export const GtstStudentProfileSection: React.FC<
  GtstStudentProfileSectionProps
> = ({
  profile,
  profileOutcome,
  loading,
  studentName,
  canEditProfile,
  personalInfoFields,
  onNavigateSection,
  onRefresh,
}) => {
  const [gtstLogoSrc, setGtstLogoSrc] = useState<string>(
    GTST_AUTH_CONFIG.logoUrl,
  );
  const [studentArtFailed, setStudentArtFailed] = useState(false);

  const studentIllustrationSrc =
    profile?.gender?.trim().toLowerCase() === 'female'
      ? STUDENT_GIRL_IMAGE
      : STUDENT_BOY_IMAGE;

  return (
    <div className="relative space-y-4">
      {/* Subtle Background Lavender Glows Behind Content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-10 h-44 w-44 rounded-full bg-[#B7DFD1]/45 blur-3xl -z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-64 -left-12 h-48 w-48 rounded-full bg-[#FFF0F0]/55 blur-3xl -z-10"
      />

      {/* 1. Welcome Back Card + Nested GTST+ Scholarship Exam Info Card */}
      <section
        aria-label="Student Welcome and GTST+ Information"
        className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#E8F9F1] border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
      >
        {/* Subtle decorative lavender wave behind student artwork */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 112"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute right-0 top-0 h-[126px] w-[62%] opacity-65"
        >
          <defs>
            <linearGradient id="gtst-prof-wave" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E6F5F3" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.32" />
            </linearGradient>
          </defs>
          <path
            d="M44 0C72 34 114 68 176 84C202 90 222 98 240 112V0H44Z"
            fill="url(#gtst-prof-wave)"
          />
        </svg>

        {/* Subtle twinkling accent sparkles around student */}
        <svg
          aria-hidden="true"
          viewBox="0 0 90 60"
          fill="none"
          className="pointer-events-none select-none absolute right-[88px] sm:right-[112px] top-3 h-10 w-14 cartoon-anim-sparkle"
        >
          <path
            d="M16 12L17.8 16.2L22 18L17.8 19.8L16 24L14.2 19.8L10 18L14.2 16.2L16 12Z"
            fill="#F59E0B"
            fillOpacity="0.72"
          />
          <circle cx="58" cy="14" r="2.4" fill="#00897B" fillOpacity="0.48" />
          <circle cx="40" cy="44" r="2" fill="#FF6B6B" fillOpacity="0.48" />
        </svg>

        {/* Welcome Greeting Row with Safe Right Padding for 2D Student Artwork */}
        <div className="relative min-h-[78px] sm:min-h-[88px] flex items-center">
          <div className="relative z-10 pr-[96px] min-[390px]:pr-[110px] sm:pr-[132px]">
            <h2 className="font-display text-[17.5px] min-[390px]:text-[19px] sm:text-[20.5px] font-extrabold text-[#172B27] leading-snug">
              Welcome Back, {studentName}
            </h2>
            <p className="mt-1 text-[12px] sm:text-[13px] text-[#2D756C] leading-relaxed font-medium">
              {GTST_AUTH_CONFIG.dashboardProfileWelcomeSubtitle}
            </p>
          </div>

          {!studentArtFailed && (
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-2 -top-3 sm:-right-1 sm:-top-4 z-10 w-[100px] min-[390px]:w-[112px] sm:w-[130px] h-[106px] min-[390px]:h-[116px] sm:h-[130px] flex items-end justify-end overflow-hidden"
            >
              <img
                src={studentIllustrationSrc}
                alt=""
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setStudentArtFailed(true)}
                className="h-full w-full object-cover object-top"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 68% 82% at 54% 56%, #000 54%, rgba(0,0,0,0.72) 70%, transparent 88%)',
                  maskImage:
                    'radial-gradient(ellipse 68% 82% at 54% 56%, #000 54%, rgba(0,0,0,0.72) 70%, transparent 88%)',
                }}
              />
            </div>
          )}
        </div>

        {/* Nested GTST+ Scholarship Exam 2026 Identity Card */}
        <div className="relative z-20 overflow-hidden rounded-[18px] bg-gradient-to-r from-[#E8F9F1] via-[#FFFFFF] to-[#CBE8DC] border border-[#E8F9F1] px-3.5 py-3 shadow-[0_8px_22px_-14px_rgba(0,105,92,0.28)] flex items-center gap-3 transition-transform duration-150 hover:-translate-y-[1px]">
          <div className="relative h-11 w-11 rounded-full bg-white border border-[#DDEBE5] shadow-[0_6px_16px_-8px_rgba(0,105,92,0.34)] p-1.5 flex items-center justify-center shrink-0">
            <img
              src={gtstLogoSrc}
              alt="GTST+ logo"
              referrerPolicy="no-referrer"
              onError={() => {
                if (gtstLogoSrc !== GTST_AUTH_CONFIG.fallbackLogoPath) {
                  setGtstLogoSrc(GTST_AUTH_CONFIG.fallbackLogoPath);
                }
              }}
              className="h-full w-full object-contain"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 h-4.5 w-4.5 rounded-full bg-[#00695C] text-white flex items-center justify-center ring-2 ring-white shadow-xs"
            >
              <GraduationCap className="h-2.5 w-2.5" strokeWidth={2.4} />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[14px] sm:text-[15px] font-extrabold text-[#003D33] leading-snug">
              {GTST_AUTH_CONFIG.dashboardProfileHeading}
            </p>
            <p className="text-[11.5px] sm:text-[12px] text-[#2C736A] mt-0.5 leading-snug font-medium">
              {GTST_AUTH_CONFIG.dashboardTagline}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Personal Information Card */}
      <section
        aria-label="Student Profile Information"
        className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.18)] space-y-4"
      >
        {/* Heading + Animated 2D Student Icon + Primary Violet Edit Profile CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <GtstProfileHeaderCartoonIcon className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27] leading-tight">
                {GTST_AUTH_CONFIG.dashboardPersonalInfoTitle}
              </h3>
              <p className="text-[11.5px] sm:text-[12px] text-[#667873] mt-0.5 leading-snug">
                {GTST_AUTH_CONFIG.dashboardPersonalInfoSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('dashboard-edit-profile')}
            disabled={!profile}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-gradient-to-r from-[#00897B] to-[#00695C] text-white font-display text-[12px] font-bold shrink-0 shadow-[0_10px_22px_-10px_rgba(0,105,92,0.68)] transition-all duration-150 hover:brightness-105 active:scale-95 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <Edit3
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={2.3}
              aria-hidden="true"
            />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Preserved Profile Update Message Panel */}
        {!canEditProfile && (
          <div className="flex items-start gap-2.5 text-[11.5px] sm:text-[12px] text-[#296C63] rounded-[14px] bg-[#FFFDF6] border border-[#E8F9F1] px-3.5 py-2.5">
            <span
              aria-hidden="true"
              className="h-5 w-5 rounded-full bg-[#00695C] text-white flex items-center justify-center shrink-0 mt-0.5"
            >
              <Info className="h-3.5 w-3.5" strokeWidth={2.3} />
            </span>
            <p className="leading-snug font-medium">
              Profile updates require the backend profile update API to be
              connected.
            </p>
          </div>
        )}

        {/* Loading, Error, Pending/Empty, or 2-Column Student Information Grid */}
        {loading && !profile ? (
          <div
            className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3 animate-pulse"
            aria-label="Loading profile details"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-[68px] rounded-[18px] bg-[#F2FBF7] border border-[#DDEBE5]"
              />
            ))}
          </div>
        ) : profileOutcome.status === 'error' ? (
          <div
            role="alert"
            className="rounded-[18px] bg-[#FFF0F0]/75 border border-[#FAD0D0] p-4 space-y-2.5"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                className="h-4 w-4 text-[#FF6B6B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-[12.5px] text-[#172B27]">
                {profileOutcome.message}
              </p>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-full bg-gradient-to-r from-[#00695C] to-[#00897B] text-white font-display text-[12px] font-bold shadow-xs active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : profileOutcome.status === 'pending_backend' ||
          profileOutcome.status === 'empty' ? (
          <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-4 text-[12.5px] text-[#667873] leading-relaxed">
            {profileOutcome.message}
          </div>
        ) : (
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3">
            {personalInfoFields.map((field) => (
              <div
                key={field.label}
                className="group rounded-[18px] bg-gradient-to-br from-white via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] px-2.5 sm:px-3 py-2.5 flex items-start gap-2 sm:gap-2.5 min-w-0 shadow-[0_6px_18px_-14px_rgba(0,105,92,0.22)] transition-all duration-150 hover:border-[#E8F9F1] hover:-translate-y-[1px] hover:shadow-[0_10px_22px_-14px_rgba(0,105,92,0.28)]"
              >
                <GtstPersonalFieldIcon
                  label={field.label}
                  className="h-8 w-8 sm:h-9 sm:w-9 mt-0.5 transition-transform duration-150 group-hover:scale-105"
                />
                <div className="min-w-0 flex-1">
                  <dt className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.04em] text-[#667873] leading-tight">
                    {field.label}
                  </dt>
                  <dd className="mt-0.5 text-[11.5px] min-[410px]:text-[12px] sm:text-[13px] font-extrabold text-[#172B27] leading-snug break-words tabular-nums">
                    {field.value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* 3. Decorative Bottom Lavender Waves & Educational Artwork */}
      <GtstProfileBottomArtwork />
    </div>
  );
};
