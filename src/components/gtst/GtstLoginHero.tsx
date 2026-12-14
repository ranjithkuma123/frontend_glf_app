import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';

const STUDENT_BOY_IMAGE = '/src/assets/images/gtst_student_boy_1797230566398.jpg';
const STUDENT_GIRL_IMAGE = '/src/assets/images/gtst_student_girl_1797230562717.jpg';

const LaurelWreath: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 42 74"
    fill="none"
    aria-hidden="true"
    className={`h-[52px] sm:h-[62px] w-auto shrink-0 ${
      side === 'right' ? '-scale-x-100' : ''
    }`}
  >
    <path
      d="M32 68C17 57 10 38 14 14"
      stroke="#E6A12E"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Outer leaves */}
    <path d="M14 14C9 10 9 4 14 2C18 6 18 11 14 14Z" fill="#F5B83D" />
    <path d="M12 24C5 22 2 16 6 12C11 15 14 20 12 24Z" fill="#F2AE30" />
    <path d="M12 35C5 34 1 28 5 23C10 26 14 31 12 35Z" fill="#EFA426" />
    <path d="M14 46C7 46 3 41 6 35C11 37 15 42 14 46Z" fill="#EB9B22" />
    <path d="M19 56C12 57 7 53 9 47C15 48 19 52 19 56Z" fill="#E4911E" />
    <path d="M26 64C20 66 15 64 16 58C21 58 26 60 26 64Z" fill="#DC871A" />
    {/* Inner leaves */}
    <path d="M15 20C20 17 24 12 22 7C17 10 14 15 15 20Z" fill="#F7C24E" />
    <path d="M15 31C21 29 25 24 24 19C19 21 15 26 15 31Z" fill="#F5B83D" />
    <path d="M17 42C23 41 28 36 27 31C21 33 17 37 17 42Z" fill="#F0AA2C" />
    <path d="M21 52C27 52 32 48 31 43C26 44 21 48 21 52Z" fill="#E99A22" />
    <path d="M27 61C33 61 37 58 37 53C32 54 28 57 27 61Z" fill="#E18D1B" />
  </svg>
);

/**
 * Full-bleed lavender GTST+ hero section matching the official portal reference:
 * - Official unmodified GTST+ logo framed with golden laurel wreaths
 * - "Global Talent Scholarship Test Plus" caption & "GTST+ Official Student Portal" badge
 * - Two friendly 2D cartoon Indian school students (boy & girl) in uniform
 * - Subtle educational line-art trophy and graduation cap motifs
 * - Layered purple wave accents smoothly transitioning into the login card
 */
export const GtstLoginHero: React.FC = () => {
  const [logoSrc, setLogoSrc] = useState<string>(GTST_AUTH_CONFIG.logoUrl);
  const [boyImgError, setBoyImgError] = useState(false);
  const [girlImgError, setGirlImgError] = useState(false);

  return (
    <div
      aria-label="GTST+ Official Student Portal banner"
      className="relative overflow-hidden bg-gradient-to-b from-[#E8F9F1] via-[#F2FBF7] to-[#F2FBF7] pt-2.5 sm:pt-4 pb-7 sm:pb-9"
    >
      {/* Focused soft radial glow strictly behind the central GTST+ logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1 -translate-x-1/2 h-[175px] w-[190px] sm:w-[250px] rounded-full bg-white/75 blur-2xl"
      />

      {/* Decorative translucent trophy icon (top-left) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-2 sm:left-5 top-2 h-10 w-10 sm:h-13 sm:w-13 text-white/60 -rotate-12"
      >
        <path
          d="M20 12h24v14c0 8.5-5.5 14-12 14s-12-5.5-12-14V12Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M20 17h-7c0 8 3 13 9 14M44 17h7c0 8-3 13-9 14"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 40v10M23 52h18M26 50h12"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Decorative translucent graduation cap icon (top-right) */}
      <svg
        viewBox="0 0 68 56"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-2 sm:right-5 top-2 h-10 w-11 sm:h-13 sm:w-15 text-white/60 rotate-12"
      >
        <path
          d="M8 22 34 10l26 12-26 12L8 22Z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M19 27.5V39c0 4 6.7 7 15 7s15-3 15-7V27.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M55 24.5V39"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="55" cy="42" r="2.5" stroke="currentColor" strokeWidth="2.2" />
      </svg>

      {/* Left Student Illustration (Indian schoolboy in uniform giving thumbs-up) */}
      {!boyImgError && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-3 sm:left-0 bottom-0 z-10 w-[114px] sm:w-[162px] md:w-[186px] select-none"
        >
          <img
            src={STUDENT_BOY_IMAGE}
            alt=""
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBoyImgError(true)}
            className="w-full h-auto object-contain object-bottom"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 64% 78% at 48% 60%, #000 48%, rgba(0,0,0,0.72) 64%, transparent 80%)',
              maskImage:
                'radial-gradient(ellipse 64% 78% at 48% 60%, #000 48%, rgba(0,0,0,0.72) 64%, transparent 80%)',
            }}
          />
        </div>
      )}

      {/* Right Student Illustration (Indian schoolgirl in uniform holding purple notebook) */}
      {!girlImgError && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 sm:right-0 bottom-0 z-10 w-[114px] sm:w-[162px] md:w-[186px] select-none"
        >
          <img
            src={STUDENT_GIRL_IMAGE}
            alt=""
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setGirlImgError(true)}
            className="w-full h-auto object-contain object-bottom"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 64% 78% at 52% 60%, #000 48%, rgba(0,0,0,0.72) 64%, transparent 80%)',
              maskImage:
                'radial-gradient(ellipse 64% 78% at 52% 60%, #000 48%, rgba(0,0,0,0.72) 64%, transparent 80%)',
            }}
          />
        </div>
      )}

      {/* Flowing violet wave accents sweeping softly along the lower hero corners */}
      <svg
        viewBox="0 0 440 84"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[62px] sm:h-[78px] w-full"
      >
        <defs>
          <linearGradient id="gtst-hero-wave-left" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00796B" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#00695C" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="gtst-hero-wave-right" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00796B" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#10907F" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          d="M0 18C48 10 92 28 148 56C174 68 198 76 226 84H0V18Z"
          fill="url(#gtst-hero-wave-left)"
        />
        <path
          d="M440 14C386 20 338 42 284 64C256 75 232 80 206 84H440V14Z"
          fill="url(#gtst-hero-wave-right)"
        />
      </svg>

      {/* Central Official Branding & Heading Column */}
      <div className="relative z-20 mx-auto flex max-w-[244px] sm:max-w-[330px] flex-col items-center text-center px-1">
        {/* Official GTST+ Logo framed by Golden Laurel Wreaths */}
        <div className="flex items-center justify-center gap-1 sm:gap-2">
          <LaurelWreath side="left" />
          <div className="flex flex-col items-center">
            <img
              src={logoSrc}
              alt="GTST+ Global Talent Scholarship Test Plus official logo"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => {
                if (logoSrc !== GTST_AUTH_CONFIG.fallbackLogoPath) {
                  setLogoSrc(GTST_AUTH_CONFIG.fallbackLogoPath);
                }
              }}
              className="h-[46px] sm:h-[58px] w-auto max-w-[134px] sm:max-w-[172px] object-contain drop-shadow-[0_4px_10px_rgba(0,105,92,0.16)]"
            />
            <p className="mt-0.5 font-display text-[9.5px] sm:text-[11.5px] font-extrabold tracking-[-0.01em] text-[#003B31] whitespace-nowrap">
              Global Talent Scholarship Test Plus
            </p>
          </div>
          <LaurelWreath side="right" />
        </div>

        {/* Official Student Portal Badge */}
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-[#E8F9F1] px-2.5 sm:px-3 py-1 shadow-[0_6px_16px_-10px_rgba(0,105,92,0.45)]">
          <GraduationCap
            className="h-3.5 w-3.5 text-[#00695C] shrink-0"
            strokeWidth={2.25}
            aria-hidden="true"
          />
          <span className="font-display text-[10.5px] sm:text-[11.5px] font-bold leading-none text-[#10907F] whitespace-nowrap">
            GTST+ Official Student Portal
          </span>
        </div>

        {/* Student Login Heading with warm amber taper accents */}
        <div className="mt-2 flex items-center justify-center gap-2 w-full">
          <span
            aria-hidden="true"
            className="h-[2.5px] w-5 sm:w-8 rounded-full bg-gradient-to-r from-transparent via-[#F59E0B] to-[#F97316]"
          />
          <h2 className="font-display text-[21px] sm:text-[26px] font-extrabold leading-tight tracking-[-0.025em] text-[#003B31] whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
            {GTST_AUTH_CONFIG.heading}
          </h2>
          <span
            aria-hidden="true"
            className="h-[2.5px] w-5 sm:w-8 rounded-full bg-gradient-to-l from-transparent via-[#F59E0B] to-[#F97316]"
          />
        </div>

        <p className="mt-0.5 max-w-[196px] sm:max-w-none text-[11px] sm:text-[13px] font-medium leading-snug text-[#1E4F49]">
          {GTST_AUTH_CONFIG.subtitle}
        </p>
      </div>
    </div>
  );
};
