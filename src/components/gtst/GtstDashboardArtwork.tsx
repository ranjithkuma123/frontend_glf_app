import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';
import type { GtstDashboardScreen } from '../../types/foundation.ts';

export type GtstServiceIconKey =
  | 'dashboard-profile'
  | 'dashboard-registration'
  | 'dashboard-payment-status'
  | 'dashboard-hall-ticket'
  | 'dashboard-study-materials'
  | 'dashboard-online-exam'
  | 'dashboard-exam-schedule'
  | 'dashboard-results'
  | 'dashboard-certificate'
  | 'dashboard-notifications'
  | 'logout';

export type GtstAnnouncementIconKind =
  | 'hall-ticket'
  | 'exam'
  | 'materials'
  | 'general';

export type GtstPersonalFieldKey =
  | 'Full Name'
  | 'Registration ID'
  | 'Date of Birth'
  | 'Gender'
  | 'Email'
  | 'Mobile'
  | 'Class'
  | 'School'
  | 'School Type'
  | 'Medium'
  | 'Father / Parent Name'
  | 'Aadhaar Number';

/**
 * Hero 2D cartoon illustration: golden scholarship trophy perched atop stacked
 * colourful books framed by golden laurel wreaths and twinkling sparkles.
 */
export const GtstHeroTrophyIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 184 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={`ht-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#00897B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00695C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`ht-gold-${uid}`} x1="68" y1="16" x2="118" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF08A" />
            <stop offset="45%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`ht-gold-dark-${uid}`} x1="72" y1="68" x2="112" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`ht-book-top-${uid}`} x1="42" y1="86" x2="136" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`ht-book-bot-${uid}`} x1="36" y1="100" x2="146" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <filter id={`ht-sh-${uid}`} x="-20%" y="-20%" width="140%" height="145%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#003B31" floodOpacity="0.38" />
          </filter>
        </defs>

        {/* Warm golden-violet aura */}
        <ellipse cx="92" cy="64" rx="74" ry="50" fill={`url(#ht-glow-${uid})`} />

        {/* Twinkling Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M24 22L26 27L31 29L26 31L24 36L22 31L17 29L22 27L24 22Z" fill="#FEF08A" />
          <path d="M162 20L164 24.5L168.5 26.5L164 28.5L162 33L160 28.5L155.5 26.5L160 24.5L162 20Z" fill="#FDE047" />
          <circle cx="48" cy="14" r="2.4" fill="#CBE8DC" />
          <circle cx="144" cy="14" r="2.2" fill="#FDE68A" />
          <circle cx="166" cy="54" r="2" fill="#80CBC4" />
        </g>

        {/* Left Golden Laurel Branch */}
        <g className="cartoon-anim-leaf-left">
          <path d="M44 90C28 76 24 52 38 26" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M36 28C30 24 30 18 36 16C40 20 40 25 36 28Z" fill="#FDE047" />
          <path d="M31 41C23 39 20 33 25 29C31 32 34 37 31 41Z" fill="#FBBF24" />
          <path d="M29 55C21 54 18 47 23 42C29 45 32 51 29 55Z" fill="#F59E0B" />
          <path d="M31 69C23 69 20 63 24 57C30 59 34 65 31 69Z" fill="#F59E0B" />
          <path d="M38 82C30 83 26 78 30 72C36 73 40 78 38 82Z" fill="#D97706" />
          <path d="M36 37C42 34 45 29 43 24C37 27 35 32 36 37Z" fill="#FEF08A" />
          <path d="M34 50C40 48 44 43 42 38C36 40 33 45 34 50Z" fill="#FDE047" />
          <path d="M35 64C42 63 46 58 44 53C38 54 35 59 35 64Z" fill="#FBBF24" />
        </g>

        {/* Right Golden Laurel Branch */}
        <g className="cartoon-anim-leaf-right">
          <path d="M140 90C156 76 160 52 146 26" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M148 28C154 24 154 18 148 16C144 20 144 25 148 28Z" fill="#FDE047" />
          <path d="M153 41C161 39 164 33 159 29C153 32 150 37 153 41Z" fill="#FBBF24" />
          <path d="M155 55C163 54 166 47 161 42C155 45 152 51 155 55Z" fill="#F59E0B" />
          <path d="M153 69C161 69 164 63 160 57C154 59 150 65 153 69Z" fill="#F59E0B" />
          <path d="M146 82C154 83 158 78 154 72C148 73 144 78 146 82Z" fill="#D97706" />
          <path d="M148 37C142 34 139 29 141 24C147 27 149 32 148 37Z" fill="#FEF08A" />
          <path d="M150 50C144 48 140 43 142 38C148 40 151 45 150 50Z" fill="#FDE047" />
          <path d="M149 64C142 63 138 58 140 53C146 54 149 59 149 64Z" fill="#FBBF24" />
        </g>

        {/* Stacked Books Base */}
        <g filter={`url(#ht-sh-${uid})`}>
          {/* Bottom Violet Book */}
          <rect x="38" y="102" width="108" height="16" rx="5" fill={`url(#ht-book-bot-${uid})`} />
          <rect x="44" y="106" width="96" height="8" rx="2.5" fill="#F2FBF7" fillOpacity="0.92" />
          <rect x="38" y="102" width="12" height="16" rx="4" fill="#004D40" />

          {/* Top Sky-Blue Book */}
          <rect x="48" y="88" width="88" height="15" rx="4.5" fill={`url(#ht-book-top-${uid})`} />
          <rect x="54" y="92" width="76" height="7" rx="2" fill="#EDF8F6" fillOpacity="0.95" />
          <rect x="48" y="88" width="11" height="15" rx="3.5" fill="#1D4ED8" />
        </g>

        {/* Central Golden Trophy */}
        <g className="cartoon-anim-cap" filter={`url(#ht-sh-${uid})`}>
          {/* Left & Right Handles */}
          <path
            d="M66 31H53C53 48 59 57 70 59"
            stroke="#FBBF24"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M118 31H131C131 48 125 57 114 59"
            stroke="#F59E0B"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Pedestal Stem & Base */}
          <rect x="85" y="69" width="14" height="14" rx="3" fill={`url(#ht-gold-dark-${uid})`} />
          <rect x="70" y="80" width="44" height="9" rx="4.5" fill="#F59E0B" />
          <rect x="74" y="82" width="36" height="3" rx="1.5" fill="#FEF08A" fillOpacity="0.7" />
          {/* Trophy Cup Body */}
          <path
            d="M64 21H120V42C120 58 108 71 92 71C76 71 64 58 64 42V21Z"
            fill={`url(#ht-gold-${uid})`}
            stroke="#FEF9C3"
            strokeWidth="1.4"
          />
          {/* Top Rim */}
          <rect x="60" y="17" width="64" height="7" rx="3.5" fill="#FDE047" stroke="#FEF9C3" strokeWidth="1" />
          {/* Glossy Cup Highlight */}
          <path d="M73 29V42C73 50 77 56 82 60" stroke="#FFFBEB" strokeOpacity="0.7" strokeWidth="3.5" strokeLinecap="round" />
          {/* Emblem Star on Cup */}
          <path
            d="M92 33L95.2 40L102.8 40.8L97 45.8L98.6 53.2L92 49.4L85.4 53.2L87 45.8L81.2 40.8L88.8 40L92 33Z"
            fill="#FFFBEB"
            stroke="#D97706"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
};

/**
 * Stacked colourful books + graduation cap artwork for Student Services card corner.
 */
export const GtstServicesBooksIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 116 74" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`sb-cap-${uid}`} x1="24" y1="8" x2="88" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#004D40" />
            <stop offset="100%" stopColor="#003B31" />
          </linearGradient>
          <linearGradient id={`sb-b1-${uid}`} x1="16" y1="48" x2="96" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`sb-b2-${uid}`} x1="22" y1="35" x2="90" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
        </defs>

        {/* Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M12 22L13.6 25.8L17.4 27.4L13.6 29L12 32.8L10.4 29L6.6 27.4L10.4 25.8L12 22Z" fill="#FBBF24" />
          <path d="M104 16L105.4 19.2L108.6 20.6L105.4 22L104 25.2L102.6 22L99.4 20.6L102.6 19.2L104 16Z" fill="#F59E0B" />
          <circle cx="98" cy="36" r="2.2" fill="#26A69A" />
        </g>

        {/* Bottom Stacked Books */}
        <g className="cartoon-anim-book">
          <rect x="16" y="51" width="84" height="14" rx="4.5" fill={`url(#sb-b1-${uid})`} />
          <rect x="23" y="54.5" width="70" height="7" rx="2" fill="#F2FBF7" fillOpacity="0.92" />
          <rect x="16" y="51" width="10" height="14" rx="3.5" fill="#004D40" />

          <rect x="22" y="39" width="74" height="13" rx="4" fill={`url(#sb-b2-${uid})`} />
          <rect x="28" y="42" width="62" height="6.5" rx="2" fill="#FFF1F7" fillOpacity="0.94" />
          <rect x="22" y="39" width="10" height="13" rx="3.5" fill="#C93B3B" />
        </g>

        {/* Graduation Cap perched on top */}
        <g className="cartoon-anim-cap">
          <path d="M40 28V38C40 42 48 45 58 45C68 45 76 42 76 38V28" fill="#004D40" />
          <polygon points="58,9 94,23 58,36 22,23" fill={`url(#sb-cap-${uid})`} stroke="#26A69A" strokeWidth="1.2" />
          <circle cx="58" cy="22" r="2.8" fill="#FBBF24" />
          <path d="M58 22C74 24 85 27 87 38" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="84.5" y="36.5" width="5" height="9" rx="2.5" fill="#FBBF24" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated megaphone 2D cartoon icon for Alerts & Announcements header.
 */
export const GtstMegaphoneCartoonIcon: React.FC<{ className?: string }> = ({
  className = 'h-7 w-7',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`mg-body-${uid}`} x1="6" y1="8" x2="30" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00897B" />
          <stop offset="100%" stopColor="#00695C" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="17" fill="#E8F9F1" />
      <g className="cartoon-anim-cap">
        <path d="M10 15.5H15L25 10V24L15 19.5H10C8.8 19.5 8 18.7 8 17.5C8 16.3 8.8 15.5 10 15.5Z" fill={`url(#mg-body-${uid})`} />
        <rect x="11.5" y="19.5" width="3.5" height="6.5" rx="1.75" transform="rotate(-12 11.5 19.5)" fill="#FF6B6B" />
        <ellipse cx="25" cy="17" rx="2" ry="6.5" fill="#80CBC4" />
        <path d="M29 14.5C30.4 15.8 30.4 18.2 29 19.5" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/**
 * Golden 2D cartoon crown icon for the Welcome Back card header.
 */
export const GtstCrownCartoonIcon: React.FC<{ className?: string }> = ({
  className = 'h-8 w-8',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 38 38" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`cr-g-${uid}`} x1="8" y1="10" x2="30" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <circle cx="19" cy="19" r="18" fill="#FFF4D6" stroke="#FDE68A" strokeWidth="1" />
      <g className="cartoon-anim-cap">
        <path
          d="M9 24L11 13L16 18L19 11L22 18L27 13L29 24H9Z"
          fill={`url(#cr-g-${uid})`}
          stroke="#FFFBEB"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <rect x="9.5" y="24.5" width="19" height="3.5" rx="1.75" fill="#D97706" />
        <circle cx="19" cy="20.5" r="1.8" fill="#00695C" />
        <circle cx="11" cy="12" r="1.4" fill="#FDE047" />
        <circle cx="19" cy="10" r="1.6" fill="#FDE047" />
        <circle cx="27" cy="12" r="1.4" fill="#FDE047" />
      </g>
    </svg>
  );
};

/**
 * Welcome Back decorative 2D illustration: checklist calendar with rising rocket
 * and golden sparkles.
 */
export const GtstWelcomeRocketCalendarIllustration: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 118 82" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`wc-cal-${uid}`} x1="18" y1="18" x2="78" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`wc-top-${uid}`} x1="18" y1="16" x2="78" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`wc-r-${uid}`} x1="66" y1="10" x2="106" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#CBE8DC" />
            <stop offset="100%" stopColor="#00897B" />
          </linearGradient>
        </defs>

        {/* Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M12 36L13.8 40L17.8 41.8L13.8 43.6L12 47.6L10.2 43.6L6.2 41.8L10.2 40L12 36Z" fill="#FBBF24" />
          <circle cx="28" cy="10" r="2.2" fill="#00897B" />
          <circle cx="106" cy="52" r="2.2" fill="#FF8585" />
        </g>

        {/* Tilted Checklist Calendar */}
        <g transform="rotate(-7 48 46)">
          <rect x="18" y="18" width="58" height="52" rx="11" fill={`url(#wc-cal-${uid})`} stroke="#E8F9F1" strokeWidth="1.5" />
          <path d="M18 28C18 22.5 22.5 18 28 18H66C71.5 18 76 22.5 76 28V31H18V28Z" fill={`url(#wc-top-${uid})`} />
          <rect x="30" y="13" width="5" height="10" rx="2.5" fill="#FBBF24" />
          <rect x="59" y="13" width="5" height="10" rx="2.5" fill="#FBBF24" />

          {/* Checkboxes */}
          {[0, 1, 2].map((col) => (
            <g key={col} transform={`translate(${26 + col * 15}, 38)`}>
              <rect width="11" height="11" rx="3" fill="#E8F9F1" />
              <path d="M2.6 5.6L4.7 7.7L8.4 3.6" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
          {[0, 1, 2].map((col) => (
            <g key={col} transform={`translate(${26 + col * 15}, 53)`}>
              <rect width="11" height="11" rx="3" fill={col < 2 ? '#E6F5F3' : '#FFF0F0'} />
              <path
                d="M2.6 5.6L4.7 7.7L8.4 3.6"
                stroke={col < 2 ? '#2563EB' : '#FF6B6B'}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </g>

        {/* Rising Achievement Rocket */}
        <g className="gtst-rocket-float">
          {/* Flame */}
          <path d="M72 47C66 51 64 57 65 61C70 60 76 57 79 52L72 47Z" fill="#F59E0B" />
          <path d="M73 48C69 51 68 54 68.5 57C71.5 56.5 75 54.5 77 51.5L73 48Z" fill="#FEF08A" />
          {/* Fins */}
          <path d="M74 34L64 38L72 46Z" fill="#FF6B6B" />
          <path d="M89 48L85 58L77 50Z" fill="#00695C" />
          {/* Rocket Body */}
          <path
            d="M105 14C94 15 83 22 73 36L87 50C101 40 108 29 109 18C109.2 15.6 107.4 13.8 105 14Z"
            fill={`url(#wc-r-${uid})`}
            stroke="#00796B"
            strokeWidth="1.3"
          />
          {/* Nose Cone */}
          <path d="M97 16C101 14.8 105 14 107.8 15.4C109 18 108.4 22 106.8 26L97 16Z" fill="#FF6B6B" />
          {/* Porthole */}
          <circle cx="90" cy="33" r="5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D cartoon icon for Alerts & Announcements cards.
 */
export const GtstAnnouncementCartoonIcon: React.FC<{
  kind: GtstAnnouncementIconKind;
  className?: string;
}> = ({ kind, className = 'h-10 w-10' }) => {
  const uid = useId().replace(/:/g, '');

  switch (kind) {
    case 'hall-ticket':
      return (
        <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`an-ht-${uid}`} x1="10" y1="8" x2="34" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="44" height="44" rx="14" fill="#FFF7DB" />
          <g className="cartoon-anim-book">
            <rect x="12" y="9" width="20" height="26" rx="4.5" fill={`url(#an-ht-${uid})`} />
            <rect x="15.5" y="14" width="13" height="2.6" rx="1.3" fill="#FFFBEB" />
            <rect x="15.5" y="19.5" width="10" height="2.4" rx="1.2" fill="#FFFBEB" fillOpacity="0.88" />
            <rect x="15.5" y="25" width="12" height="2.4" rx="1.2" fill="#FFFBEB" fillOpacity="0.88" />
            <circle cx="30" cy="30" r="5.5" fill="#00695C" stroke="#FFF7DB" strokeWidth="1.5" />
            <path d="M27.8 30L29.3 31.5L32.4 28.4" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'exam':
      return (
        <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`an-ex-${uid}`} x1="10" y1="10" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#00695C" />
            </linearGradient>
          </defs>
          <rect width="44" height="44" rx="14" fill="#E8F9F1" />
          <g className="cartoon-anim-calendar">
            <rect x="10" y="12" width="24" height="22" rx="5.5" fill="#FFFFFF" stroke="#80CBC4" strokeWidth="1.5" />
            <path d="M10 17.5C10 14.5 12.5 12 15.5 12H28.5C31.5 12 34 14.5 34 17.5V19H10V17.5Z" fill={`url(#an-ex-${uid})`} />
            <rect x="15" y="9" width="3" height="6" rx="1.5" fill="#004D40" />
            <rect x="26" y="9" width="3" height="6" rx="1.5" fill="#004D40" />
            <rect x="14.5" y="22.5" width="4" height="3.5" rx="1" fill="#B7DFD1" />
            <rect x="20" y="22.5" width="4" height="3.5" rx="1" fill="#00695C" className="cartoon-anim-date" />
            <rect x="25.5" y="22.5" width="4" height="3.5" rx="1" fill="#B7DFD1" />
            <rect x="14.5" y="28" width="4" height="3.5" rx="1" fill="#B7DFD1" />
            <rect x="20" y="28" width="4" height="3.5" rx="1" fill="#B7DFD1" />
            <rect x="25.5" y="28" width="4" height="3.5" rx="1" fill="#FF6B6B" />
          </g>
        </svg>
      );

    case 'materials':
      return (
        <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`an-mt-${uid}`} x1="9" y1="12" x2="35" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <rect width="44" height="44" rx="14" fill="#E3FAEE" />
          <g className="cartoon-anim-book">
            <path d="M10 15C13.8 13.5 18.2 14.2 22 16.8V31.5C18.2 29.2 13.8 28.8 10 30.2V15Z" fill={`url(#an-mt-${uid})`} className="cartoon-anim-page-left" />
            <path d="M34 15C30.2 13.5 25.8 14.2 22 16.8V31.5C25.8 29.2 30.2 28.8 34 30.2V15Z" fill="#10B981" className="cartoon-anim-page-right" />
            <path d="M13 19.5H19M13 23.5H18" stroke="#ECFDF5" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M25 19.5H31M26 23.5H31" stroke="#ECFDF5" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="22" y1="16.8" x2="22" y2="31.5" stroke="#047857" strokeWidth="1.4" />
          </g>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <rect width="44" height="44" rx="14" fill="#E6F5F3" />
          <g className="cartoon-anim-bell">
            <path d="M22 10C16.8 10 13.5 13.6 13.5 18.4V23.2L11 26.2H33L30.5 23.2V18.4C30.5 13.6 27.2 10 22 10Z" fill="#2563EB" />
            <circle cx="22" cy="29.5" r="2.6" fill="#60A5FA" />
          </g>
        </svg>
      );
  }
};

/**
 * Resolves the appropriate announcement cartoon icon kind from real backend
 * notification metadata without inventing content.
 */
export function resolveAnnouncementIconKind(
  targetSection?: GtstDashboardScreen,
  title?: string,
  category?: string,
): GtstAnnouncementIconKind {
  const lowerTitle = (title ?? '').toLowerCase();
  if (
    targetSection === 'dashboard-hall-ticket' ||
    lowerTitle.includes('hall ticket') ||
    lowerTitle.includes('admit card')
  ) {
    return 'hall-ticket';
  }
  if (
    targetSection === 'dashboard-exam-schedule' ||
    targetSection === 'dashboard-online-exam' ||
    category === 'exam' ||
    lowerTitle.includes('timetable') ||
    lowerTitle.includes('mock exam') ||
    lowerTitle.includes('schedule')
  ) {
    return 'exam';
  }
  if (
    targetSection === 'dashboard-study-materials' ||
    lowerTitle.includes('syllabus') ||
    lowerTitle.includes('study')
  ) {
    return 'materials';
  }
  return 'general';
}

/**
 * Distinct 2D animated cartoon-style icon system for all 11 Student Services rows.
 */
export const GtstServiceCartoonIcon: React.FC<{
  kind: GtstServiceIconKey;
  hasUnread?: boolean;
  className?: string;
}> = ({ kind, hasUnread = false, className = 'h-11 w-11' }) => {
  const uid = useId().replace(/:/g, '');

  switch (kind) {
    case 'dashboard-profile':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-pr-${uid}`} x1="12" y1="10" x2="34" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#004D40" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#E8F9F1" />
          <g className="cartoon-anim-figures">
            <circle cx="23" cy="17.5" r="6.2" fill={`url(#sv-pr-${uid})`} />
            <path d="M12.5 34.5C12.5 28.6 17 25 23 25C29 25 33.5 28.6 33.5 34.5" fill={`url(#sv-pr-${uid})`} />
            <circle cx="23" cy="17.5" r="2.2" fill="#E8F9F1" fillOpacity="0.28" />
          </g>
        </svg>
      );

    case 'dashboard-registration':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-rg-${uid}`} x1="11" y1="10" x2="33" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#00695C" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#F2FBF7" />
          <g className="cartoon-anim-book">
            <rect x="12" y="11" width="19" height="24" rx="4.5" fill="#FFFFFF" stroke={`url(#sv-rg-${uid})`} strokeWidth="1.8" />
            <rect x="17" y="8.5" width="9" height="4.5" rx="2.2" fill="#00695C" />
            <rect x="16" y="17.5" width="11" height="2.4" rx="1.2" fill="#26A69A" />
            <rect x="16" y="22.5" width="8" height="2.4" rx="1.2" fill="#80CBC4" />
            <rect x="16" y="27.5" width="9" height="2.4" rx="1.2" fill="#80CBC4" />
            {/* Pencil */}
            <path d="M27.5 29.5L35 22L38 25L30.5 32.5L26.5 33.5L27.5 29.5Z" fill="#FF6B6B" stroke="#FFFFFF" strokeWidth="1" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'dashboard-payment-status':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-py-${uid}`} x1="9" y1="14" x2="36" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="55%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#00695C" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#FFF2F2" />
          <g className="cartoon-anim-cap">
            <rect x="9" y="14" width="26" height="18" rx="4.5" fill={`url(#sv-py-${uid})`} />
            <rect x="9" y="18.5" width="26" height="3.5" fill="#003D33" fillOpacity="0.35" />
            <rect x="13" y="24.5" width="6.5" height="4.2" rx="1.2" fill="#FDE047" />
            <circle cx="33.5" cy="31.5" r="6" fill="#22A06B" stroke="#FFF2F2" strokeWidth="1.8" />
            <path d="M30.8 31.5L32.6 33.3L36.2 29.7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'dashboard-hall-ticket':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-ht-${uid}`} x1="9" y1="14" x2="37" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#FFF4DE" />
          <g className="cartoon-anim-cap">
            <path
              d="M10 15.5C10 13.8 11.3 12.5 13 12.5H33C34.7 12.5 36 13.8 36 15.5V19.5C34.3 19.5 33 20.8 33 22.5C33 24.2 34.3 25.5 36 25.5V29.5C36 31.2 34.7 32.5 33 32.5H13C11.3 32.5 10 31.2 10 29.5V25.5C11.7 25.5 13 24.2 13 22.5C13 20.8 11.7 19.5 10 19.5V15.5Z"
              fill={`url(#sv-ht-${uid})`}
            />
            <line x1="25" y1="14.5" x2="25" y2="30.5" stroke="#FFFBEB" strokeWidth="1.4" strokeDasharray="2.5 2.5" />
            <circle cx="18" cy="22.5" r="3.6" fill="#FFFBEB" />
            <rect x="28" y="19" width="4.5" height="2" rx="1" fill="#FFFBEB" />
            <rect x="28" y="23.5" width="3.5" height="2" rx="1" fill="#FFFBEB" fillOpacity="0.85" />
          </g>
        </svg>
      );

    case 'dashboard-study-materials':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <rect width="46" height="46" rx="15" fill="#E6F7F4" />
          <g className="cartoon-anim-book">
            {/* Bottom Blue Book */}
            <rect x="11" y="28" width="24" height="7" rx="2.5" fill="#2563EB" />
            <rect x="14.5" y="29.8" width="18" height="3.2" rx="1" fill="#EDF8F6" />
            {/* Middle Rose Book */}
            <rect x="13" y="20.5" width="22" height="7" rx="2.5" fill="#FF6B6B" />
            <rect x="16.5" y="22.3" width="16" height="3.2" rx="1" fill="#FFF1F7" />
            {/* Top Emerald Book */}
            <rect x="11" y="13" width="23" height="7" rx="2.5" fill="#10B981" />
            <rect x="14.5" y="14.8" width="17" height="3.2" rx="1" fill="#ECFDF5" />
          </g>
        </svg>
      );

    case 'dashboard-online-exam':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-oe-${uid}`} x1="12" y1="12" x2="34" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#E6F5F3" />
          <g className="cartoon-anim-cap">
            <rect x="12" y="13" width="22" height="16" rx="3.2" fill="#1E293B" />
            <rect x="14" y="15" width="18" height="12" rx="1.8" fill={`url(#sv-oe-${uid})`} />
            {/* Mini graduation cap on screen */}
            <polygon points="23,17.2 28.5,19.8 23,22.4 17.5,19.8" fill="#FFFFFF" />
            <path d="M20 21.3V24C20 24.8 21.3 25.4 23 25.4C24.7 25.4 26 24.8 26 24V21.3" fill="#FEF08A" />
            {/* Laptop Base */}
            <path d="M8.5 30.5H37.5L35 33.5H11L8.5 30.5Z" fill="#00695C" />
          </g>
        </svg>
      );

    case 'dashboard-exam-schedule':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-es-${uid}`} x1="10" y1="11" x2="36" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="100%" stopColor="#00897B" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#FDECF6" />
          <g className="cartoon-anim-calendar">
            <rect x="11" y="13" width="24" height="22" rx="5.5" fill="#FFFFFF" stroke="#F5B8DA" strokeWidth="1.5" />
            <path d="M11 18.5C11 15.5 13.5 13 16.5 13H29.5C32.5 13 35 15.5 35 18.5V20H11V18.5Z" fill={`url(#sv-es-${uid})`} />
            <rect x="16" y="10" width="3" height="6" rx="1.5" fill="#00695C" />
            <rect x="27" y="10" width="3" height="6" rx="1.5" fill="#00695C" />
            <circle cx="17" cy="24.5" r="2" fill="#CBE8DC" />
            <circle cx="23" cy="24.5" r="2.2" fill="#FF6B6B" className="cartoon-anim-date" />
            <circle cx="29" cy="24.5" r="2" fill="#CBE8DC" />
            <circle cx="17" cy="30" r="2" fill="#CBE8DC" />
            <circle cx="23" cy="30" r="2" fill="#00695C" />
            <circle cx="29" cy="30" r="2" fill="#CBE8DC" />
          </g>
        </svg>
      );

    case 'dashboard-results':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-rs-${uid}`} x1="12" y1="14" x2="34" y2="35" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#F2FBF7" />
          <g className="cartoon-anim-book">
            <rect x="12" y="25" width="5.5" height="10" rx="2.75" fill="#26A69A" />
            <rect x="20.2" y="19.5" width="5.5" height="15.5" rx="2.75" fill="#00695C" />
            <rect x="28.5" y="13.5" width="5.5" height="21.5" rx="2.75" fill={`url(#sv-rs-${uid})`} />
            <path d="M13 19L22 14L31.5 10.5" stroke="#22A06B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="10.5" r="2.2" fill="#22A06B" />
          </g>
        </svg>
      );

    case 'dashboard-certificate':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-ct-${uid}`} x1="14" y1="10" x2="32" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#FFF5DA" />
          <g className="cartoon-anim-cap">
            <path d="M18 26L15 36.5L21 33.5L23 36.5L23 27Z" fill="#FF6B6B" />
            <path d="M28 26L31 36.5L25 33.5L23 36.5L23 27Z" fill="#00695C" />
            <circle cx="23" cy="19.5" r="9.5" fill={`url(#sv-ct-${uid})`} stroke="#FFFBEB" strokeWidth="1.4" />
            <path
              d="M23 14.5L24.6 17.8L28.2 18.3L25.6 20.8L26.2 24.4L23 22.7L19.8 24.4L20.4 20.8L17.8 18.3L21.4 17.8L23 14.5Z"
              fill="#FFFBEB"
            />
          </g>
        </svg>
      );

    case 'dashboard-notifications':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`sv-nt-${uid}`} x1="14" y1="11" x2="32" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#00695C" />
            </linearGradient>
          </defs>
          <rect width="46" height="46" rx="15" fill="#F2FBF7" />
          <g className={hasUnread ? 'cartoon-anim-bell' : 'cartoon-anim-cap'}>
            <circle cx="23" cy="11.5" r="2.2" fill="#F59E0B" />
            <path
              d="M23 12.5C17.8 12.5 14.5 16.2 14.5 21V26L12 29.2H34L31.5 26V21C31.5 16.2 28.2 12.5 23 12.5Z"
              fill={`url(#sv-nt-${uid})`}
            />
            <circle cx="23" cy="32.2" r="2.8" fill="#F59E0B" />
          </g>
          {hasUnread && (
            <circle cx="33.5" cy="13.5" r="4.2" fill="#FF6B6B" stroke="#F2FBF7" strokeWidth="1.6" className="cartoon-anim-badge" />
          )}
        </svg>
      );

    case 'logout':
      return (
        <svg viewBox="0 0 46 46" fill="none" aria-hidden="true" className={className}>
          <rect width="46" height="46" rx="15" fill="#FFE6EE" />
          <path
            d="M21 13H15.5C13.8 13 12.5 14.3 12.5 16V30C12.5 31.7 13.8 33 15.5 33H21"
            stroke="#FF6B6B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 17.5L33 23L27.5 28.5M32.5 23H19.5"
            stroke="#FF6B6B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

/**
 * Animated 2D cartoon-style medallions for all 12 Personal Information fields.
 * Uses GPU-composited micro-animations with viewport pausing and reduced-motion compliance.
 */
export const GtstPersonalFieldIcon: React.FC<{
  label: string;
  className?: string;
}> = ({ label, className = 'h-9 w-9' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();
  const key = label as GtstPersonalFieldKey;

  const surfaceTint: Record<GtstPersonalFieldKey, string> = {
    'Full Name': 'bg-[#E8F9F1] border-[#E8F9F1]',
    'Registration ID': 'bg-[#EAEFFF] border-[#D3E0FF]',
    'Date of Birth': 'bg-[#F2FBF7] border-[#E8F9F1]',
    Gender: 'bg-[#FFF0F7] border-[#F9D5E8]',
    Email: 'bg-[#EDF5FF] border-[#D5E6FF]',
    Mobile: 'bg-[#F2FBF7] border-[#E8F9F1]',
    Class: 'bg-[#F2FBF7] border-[#E8F9F1]',
    School: 'bg-[#EEF3FF] border-[#D6E3FF]',
    'School Type': 'bg-[#E8F9F1] border-[#E8F9F1]',
    Medium: 'bg-[#FCEEF8] border-[#F5D2EA]',
    'Father / Parent Name': 'bg-[#EEF5FF] border-[#D4E6FF]',
    'Aadhaar Number': 'bg-[#ECFBF4] border-[#C9F0DD]',
  };

  const tintClass =
    surfaceTint[key] ?? 'bg-[#E8F9F1] border-[#E8F9F1]';

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`rounded-full border flex items-center justify-center shrink-0 shadow-[0_4px_12px_-6px_rgba(0,105,92,0.28)] ${
        isPlaying ? '' : 'cartoon-paused'
      } ${tintClass} ${className}`}
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5 overflow-visible">
        <defs>
          <linearGradient id={`pf-v-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`pf-b-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`pf-p-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#00796B" />
          </linearGradient>
          <linearGradient id={`pf-g-${uid}`} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {key === 'Full Name' && (
          <g className="gtst-icon-breathe">
            <circle cx="14" cy="10" r="4.2" fill={`url(#pf-v-${uid})`} />
            <path d="M6.5 22.5C6.5 18.2 9.8 15.6 14 15.6C18.2 15.6 21.5 18.2 21.5 22.5" fill={`url(#pf-v-${uid})`} fillOpacity="0.88" />
            <circle cx="12.8" cy="9" r="1.1" fill="#E8F9F1" fillOpacity="0.65" />
          </g>
        )}

        {key === 'Registration ID' && (
          <g className="gtst-icon-breathe">
            <rect x="4" y="6.5" width="20" height="15" rx="3.5" fill="#FFFFFF" stroke={`url(#pf-b-${uid})`} strokeWidth="1.9" />
            <rect x="4" y="6.5" width="20" height="4.2" rx="2" fill={`url(#pf-b-${uid})`} />
            <circle cx="9.6" cy="15.2" r="2.1" fill="#00695C" />
            <rect x="13.5" y="13.4" width="7.2" height="1.8" rx="0.9" fill="#00897B" />
            <rect x="13.5" y="16.6" width="5.2" height="1.6" rx="0.8" fill="#26A69A" />
          </g>
        )}

        {key === 'Date of Birth' && (
          <g className="gtst-icon-breathe">
            <rect x="4.5" y="6.5" width="19" height="16.5" rx="3.5" fill="#FFFFFF" stroke={`url(#pf-v-${uid})`} strokeWidth="1.8" />
            <path d="M4.5 10C4.5 8 6.1 6.5 8 6.5H20C21.9 6.5 23.5 8 23.5 10V11.5H4.5V10Z" fill={`url(#pf-v-${uid})`} />
            <rect x="8.5" y="4" width="2.4" height="4.8" rx="1.2" fill="#FF6B6B" />
            <rect x="17.1" y="4" width="2.4" height="4.8" rx="1.2" fill="#FF6B6B" />
            <rect x="8.2" y="14.2" width="3" height="2.6" rx="0.8" fill="#B7DFD1" />
            <rect x="12.5" y="14.2" width="3" height="2.6" rx="0.8" fill="#00695C" />
            <rect x="16.8" y="14.2" width="3" height="2.6" rx="0.8" fill="#B7DFD1" />
            <rect x="8.2" y="18" width="3" height="2.6" rx="0.8" fill="#B7DFD1" />
            <rect x="12.5" y="18" width="3" height="2.6" rx="0.8" fill="#FF8585" />
          </g>
        )}

        {key === 'Gender' && (
          <g className="gtst-icon-breathe">
            <circle cx="11.2" cy="10.2" r="3.4" fill={`url(#pf-p-${uid})`} />
            <path d="M5.5 21.5C5.5 17.8 8 15.6 11.2 15.6C14.4 15.6 16.9 17.8 16.9 21.5" fill={`url(#pf-p-${uid})`} fillOpacity="0.9" />
            <circle cx="18.6" cy="11.2" r="2.6" fill="#00695C" />
            <path d="M16.4 16.2C19.2 16.2 22.2 17.8 22.5 21.2" stroke="#00695C" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        )}

        {key === 'Email' && (
          <g className="gtst-icon-breathe">
            <rect x="4" y="6.8" width="20" height="14.4" rx="3.4" fill="#FFFFFF" stroke={`url(#pf-b-${uid})`} strokeWidth="1.9" />
            <path d="M5.5 8.8L14 15.2L22.5 8.8" stroke={`url(#pf-v-${uid})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="21.5" cy="8" r="2.2" fill="#FF6B6B" />
          </g>
        )}

        {key === 'Mobile' && (
          <g className="gtst-icon-breathe">
            <path
              d="M8.5 5.2H12L13.7 9.8L11.4 11.4C12.6 13.7 14.3 15.4 16.6 16.6L18.2 14.3L22.8 16V19.5C22.8 20.9 21.7 22 20.3 22C12.7 21.5 6.5 15.3 6 7.7C6 6.3 7.1 5.2 8.5 5.2Z"
              fill={`url(#pf-v-${uid})`}
            />
            <path d="M17.2 7.5C19 7.8 20.2 9 20.5 10.8" stroke="#FF6B6B" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {key === 'Class' && (
          <g className="cartoon-anim-cap">
            <path d="M8.5 14V19C8.5 20.8 11 22 14 22C17 22 19.5 20.8 19.5 19V14" fill="#00695C" fillOpacity="0.88" />
            <polygon points="14,5.5 24,10.5 14,15.5 4,10.5" fill={`url(#pf-v-${uid})`} />
            <path d="M22.2 11.4V17.4" stroke="#F59E0B" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="22.2" cy="18.2" r="1.5" fill="#FBBF24" />
          </g>
        )}

        {key === 'School' && (
          <g className="gtst-icon-breathe">
            <path d="M14 5L23.5 10.5V22.5H4.5V10.5L14 5Z" fill="#FFFFFF" stroke={`url(#pf-b-${uid})`} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M14 5L23.5 10.5H4.5L14 5Z" fill={`url(#pf-b-${uid})`} />
            <rect x="11.5" y="15.5" width="5" height="7" rx="1.2" fill="#00695C" />
            <rect x="7.5" y="13" width="2.5" height="2.5" rx="0.6" fill="#93C5FD" />
            <rect x="18" y="13" width="2.5" height="2.5" rx="0.6" fill="#93C5FD" />
          </g>
        )}

        {key === 'School Type' && (
          <g className="gtst-icon-breathe">
            <polygon points="14,4.8 23.2,9.5 14,14.2 4.8,9.5" fill={`url(#pf-v-${uid})`} />
            <path d="M5.5 14.5L14 18.8L22.5 14.5" stroke="#00897B" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.5 18.8L14 23.1L22.5 18.8" stroke="#FF6B6B" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {key === 'Medium' && (
          <g className="gtst-icon-breathe">
            <path d="M5.5 20.5L10 7.5L14.5 20.5M7 16.5H13" stroke={`url(#pf-p-${uid})`} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16.5 16C16.5 14.4 17.7 13.2 19.3 13.2C20.9 13.2 21.8 14.2 21.8 16V20.2M21.8 17.2C20.7 16.6 16.6 16.7 16.6 18.8C16.6 20 17.9 20.6 19.4 20.3C20.6 20 21.4 19.2 21.8 18.4" stroke="#00695C" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        )}

        {key === 'Father / Parent Name' && (
          <g className="gtst-icon-breathe">
            <circle cx="10.5" cy="9.5" r="3.4" fill={`url(#pf-b-${uid})`} />
            <path d="M4.8 21.5C4.8 17.8 7.3 15.5 10.5 15.5C13.7 15.5 16.2 17.8 16.2 21.5" fill={`url(#pf-b-${uid})`} fillOpacity="0.9" />
            <circle cx="18.8" cy="11.4" r="2.7" fill={`url(#pf-v-${uid})`} />
            <path d="M15.8 21.5C16 18.4 17.4 16.6 19.4 16.6C21.4 16.6 23 18.4 23.2 21.5" fill={`url(#pf-v-${uid})`} fillOpacity="0.88" />
          </g>
        )}

        {key === 'Aadhaar Number' && (
          <g className="gtst-icon-breathe">
            <path
              d="M14 4.2L22 7.6V13.8C22 18.6 18.5 22.3 14 23.8C9.5 22.3 6 18.6 6 13.8V7.6L14 4.2Z"
              fill={`url(#pf-g-${uid})`}
            />
            <path
              d="M10.4 14.2L12.8 16.6L17.8 11.4"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </span>
  );
};

/**
 * Enhanced 2D cartoon illustration for the Student Profile hero banner:
 * golden trophy, graduation cap, colourful stacked books, golden laurels & sparkles.
 */
export const GtstProfileHeroTrophyCapIllustration: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 198 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={`pht-glow-${uid}`} cx="54%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.5" />
            <stop offset="55%" stopColor="#00897B" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#00695C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`pht-gold-${uid}`} x1="88" y1="16" x2="146" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF08A" />
            <stop offset="48%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`pht-cap-${uid}`} x1="18" y1="54" x2="86" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="55%" stopColor="#279384" />
            <stop offset="100%" stopColor="#003B31" />
          </linearGradient>
          <linearGradient id={`pht-book1-${uid}`} x1="16" y1="92" x2="96" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`pht-book2-${uid}`} x1="22" y1="80" x2="94" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <filter id={`pht-sh-${uid}`} x="-20%" y="-20%" width="145%" height="145%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#003B31" floodOpacity="0.38" />
          </filter>
        </defs>

        {/* Warm aura */}
        <ellipse cx="104" cy="66" rx="82" ry="52" fill={`url(#pht-glow-${uid})`} />

        {/* Twinkling Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M22 28L24 33L29 35L24 37L22 42L20 37L15 35L20 33L22 28Z" fill="#FEF08A" />
          <path d="M178 24L180 28.5L184.5 30.5L180 32.5L178 37L176 32.5L171.5 30.5L176 28.5L178 24Z" fill="#FDE047" />
          <circle cx="62" cy="18" r="2.4" fill="#CBE8DC" />
          <circle cx="158" cy="16" r="2.2" fill="#FDE68A" />
          <circle cx="178" cy="64" r="2.1" fill="#80CBC4" />
        </g>

        {/* Golden Laurel Wreath behind Trophy */}
        <g className="cartoon-anim-leaf-left">
          <path d="M84 96C66 80 62 52 78 24" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M76 26C70 22 70 16 76 14C80 18 80 23 76 26Z" fill="#FDE047" />
          <path d="M70 40C62 38 59 32 64 27C70 30 73 36 70 40Z" fill="#FBBF24" />
          <path d="M68 55C60 54 57 47 62 42C68 45 71 51 68 55Z" fill="#F59E0B" />
          <path d="M71 70C63 70 60 64 64 58C70 60 73 66 71 70Z" fill="#F59E0B" />
        </g>

        <g className="cartoon-anim-leaf-right">
          <path d="M154 96C172 80 176 52 160 24" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M162 26C168 22 168 16 162 14C158 18 158 23 162 26Z" fill="#FDE047" />
          <path d="M168 40C176 38 179 32 174 27C168 30 165 36 168 40Z" fill="#FBBF24" />
          <path d="M170 55C178 54 181 47 176 42C170 45 167 51 170 55Z" fill="#F59E0B" />
          <path d="M167 70C175 70 178 64 174 58C168 60 165 66 167 70Z" fill="#F59E0B" />
          <path d="M160 85C168 86 172 80 168 74C162 75 158 81 160 85Z" fill="#D97706" />
        </g>

        {/* Golden Trophy (Right-Center) */}
        <g className="cartoon-anim-cap" filter={`url(#pht-sh-${uid})`}>
          <path d="M94 33H80C80 51 87 61 98 63" stroke="#FBBF24" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M144 33H158C158 51 151 61 140 63" stroke="#F59E0B" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="112" y="74" width="14" height="17" rx="3" fill="#D97706" />
          <rect x="94" y="88" width="50" height="11" rx="5" fill="#F59E0B" />
          <rect x="99" y="90.5" width="40" height="3.2" rx="1.6" fill="#FEF08A" fillOpacity="0.72" />
          <path
            d="M91 21H147V44C147 61 135 76 119 76C103 76 91 61 91 44V21Z"
            fill={`url(#pht-gold-${uid})`}
            stroke="#FEF9C3"
            strokeWidth="1.4"
          />
          <rect x="87" y="17" width="64" height="7.5" rx="3.75" fill="#FDE047" stroke="#FEF9C3" strokeWidth="1" />
          <path d="M100 30V44C100 52 104 59 109 63" stroke="#FFFBEB" strokeOpacity="0.72" strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M119 35L122.4 42.3L130.4 43.2L124.4 48.5L126 56.2L119 52.2L112 56.2L113.6 48.5L107.6 43.2L115.6 42.3L119 35Z"
            fill="#FFFBEB"
            stroke="#D97706"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>

        {/* Stacked Books + Graduation Cap (Left Foreground) */}
        <g className="cartoon-anim-book" filter={`url(#pht-sh-${uid})`}>
          {/* Bottom Rose Book */}
          <rect x="16" y="95" width="84" height="15" rx="4.5" fill={`url(#pht-book1-${uid})`} />
          <rect x="23" y="98.5" width="70" height="7.5" rx="2" fill="#FFF1F7" fillOpacity="0.94" />
          <rect x="16" y="95" width="11" height="15" rx="3.5" fill="#C93B3B" />

          {/* Top Indigo Book */}
          <rect x="24" y="81" width="74" height="14" rx="4" fill={`url(#pht-book2-${uid})`} />
          <rect x="30" y="84.5" width="62" height="6.8" rx="2" fill="#EEF2FF" fillOpacity="0.94" />
          <rect x="24" y="81" width="10" height="14" rx="3.5" fill="#23756A" />

          {/* Graduation Cap resting on stacked books */}
          <path d="M40 72V80C40 83.2 48 85.8 58 85.8C68 85.8 76 83.2 76 80V72" fill="#004D40" />
          <polygon points="58,53 93,67 58,80 23,67" fill={`url(#pht-cap-${uid})`} stroke="#BFDBFE" strokeWidth="1.2" />
          <circle cx="58" cy="66" r="2.6" fill="#FBBF24" />
          <path d="M58 66C73 68 83 71 85 81" stroke="#F59E0B" strokeWidth="2.3" strokeLinecap="round" />
          <rect x="82.5" y="79.5" width="4.8" height="8.5" rx="2.4" fill="#FBBF24" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D student profile icon medallion for the Personal Information section header.
 */
export const GtstProfileHeaderCartoonIcon: React.FC<{ className?: string }> = ({
  className = 'h-10 w-10',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 42 42" fill="none" className="w-full h-full">
        <defs>
          <linearGradient id={`ph-bg-${uid}`} x1="4" y1="4" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8F9F1" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`ph-fg-${uid}`} x1="12" y1="10" x2="30" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <circle cx="21" cy="21" r="20" fill={`url(#ph-bg-${uid})`} stroke="#E8F9F1" strokeWidth="1.2" />
        <g className="cartoon-anim-figures">
          <circle cx="21" cy="16" r="5.4" fill={`url(#ph-fg-${uid})`} />
          <path d="M11.5 31.5C11.5 26 15.6 22.8 21 22.8C26.4 22.8 30.5 26 30.5 31.5" fill={`url(#ph-fg-${uid})`} />
          <circle cx="19.5" cy="14.5" r="1.4" fill="#E8F9F1" fillOpacity="0.55" />
        </g>
        <circle cx="32.5" cy="11.5" r="3" fill="#FF6B6B" stroke="#E8F9F1" strokeWidth="1.4" className="cartoon-anim-sparkle" />
      </svg>
    </span>
  );
};

/**
 * Decorative lavender waves + 2D cartoon graduation cap, stacked books,
 * golden trophy, and leaves illustration displayed cleanly at the bottom
 * of the Student Profile screen above the bottom navigation.
 */
export const GtstProfileBottomArtwork: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`block pointer-events-none select-none relative overflow-hidden -mx-4 sm:-mx-5 -mb-8 w-[calc(100%+2rem)] sm:w-[calc(100%+2.5rem)] pt-4 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 440 162"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id={`pb-w1-${uid}`} x1="0" y1="68" x2="440" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8F9F1" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#B7DFD1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`pb-w2-${uid}`} x1="0" y1="92" x2="440" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B7DFD1" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F2FBF7" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id={`pb-gold-${uid}`} x1="304" y1="24" x2="366" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF08A" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`pb-cap-${uid}`} x1="224" y1="42" x2="328" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#003B31" />
          </linearGradient>
          <linearGradient id={`pb-pink-book-${uid}`} x1="234" y1="84" x2="358" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`pb-violet-book-${uid}`} x1="222" y1="104" x2="372" y2="130" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`pb-leaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <filter id={`pb-sh-${uid}`} x="-12%" y="-12%" width="128%" height="135%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#004D40" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Soft Lavender Decorative Waves */}
        <path
          d="M0 96C68 72 138 118 228 96C312 75 376 46 440 54V162H0V96Z"
          fill={`url(#pb-w1-${uid})`}
        />
        <path
          d="M0 116C84 96 154 136 254 128C334 122 390 100 440 108V162H0V116Z"
          fill={`url(#pb-w2-${uid})`}
        />

        {/* Subtle Non-Distracting Educational Watermark (Left Side) */}
        <g opacity="0.16" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="62,62 94,76 62,90 30,76" fill="#00897B" fillOpacity="0.18" />
          <path d="M44 82V94C44 98 52 101 62 101C72 101 80 98 80 94V82" />
          <circle cx="122" cy="52" r="4" fill="#00897B" stroke="none" />
          <circle cx="144" cy="76" r="2.5" fill="#FF6B6B" stroke="none" />
        </g>

        {/* Teal-Blue Botanical Leaves behind Books */}
        <g className="cartoon-anim-leaf-left">
          <path d="M236 124C212 114 202 98 206 84C224 90 236 106 236 124Z" fill={`url(#pb-leaf-${uid})`} />
          <path d="M234 126C210 124 196 116 192 104C210 104 226 112 234 126Z" fill="#2DD4BF" />
        </g>
        <g className="cartoon-anim-leaf-right">
          <path d="M362 122C382 108 398 88 400 66C378 72 364 94 362 122Z" fill={`url(#pb-leaf-${uid})`} />
          <path d="M366 124C388 122 404 112 412 96C392 98 374 108 366 124Z" fill="#38BDF8" />
        </g>

        {/* Golden Trophy perched on right */}
        <g className="gtst-wave-float" filter={`url(#pb-sh-${uid})`}>
          <path d="M320 34H306C306 52 313 62 325 64" stroke="#FBBF24" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M364 34H378C378 52 371 62 359 64" stroke="#F59E0B" strokeWidth="5.5" strokeLinecap="round" />
          <rect x="336" y="72" width="12" height="16" rx="3" fill="#D97706" />
          <path
            d="M316 22H368V45C368 61 357 74 342 74C327 74 316 61 316 45V22Z"
            fill={`url(#pb-gold-${uid})`}
            stroke="#FEF9C3"
            strokeWidth="1.4"
          />
          <rect x="312" y="18" width="60" height="7" rx="3.5" fill="#FDE047" />
          <path
            d="M342 35L345.3 42.2L353.2 43L347.3 48.2L348.9 55.8L342 51.9L335.1 55.8L336.7 48.2L330.8 43L338.7 42.2L342 35Z"
            fill="#FFFBEB"
          />
        </g>

        {/* Stacked Colourful Books */}
        <g filter={`url(#pb-sh-${uid})`}>
          {/* Bottom Violet Book */}
          <rect x="224" y="106" width="144" height="24" rx="7" fill={`url(#pb-violet-book-${uid})`} />
          <rect x="234" y="111.5" width="124" height="13" rx="3.5" fill="#FFFDF6" fillOpacity="0.95" />
          <rect x="224" y="106" width="16" height="24" rx="6" fill="#004D40" />
          <line x1="244" y1="118" x2="348" y2="118" stroke="#B7DFD1" strokeWidth="1.4" />

          {/* Top Rose-Pink Book */}
          <rect x="236" y="84" width="122" height="23" rx="6.5" fill={`url(#pb-pink-book-${uid})`} />
          <rect x="246" y="89.5" width="102" height="12" rx="3" fill="#FFF1F7" fillOpacity="0.95" />
          <rect x="236" y="84" width="15" height="23" rx="5.5" fill="#C93B3B" />
          <line x1="256" y1="95.5" x2="338" y2="95.5" stroke="#FFD6D6" strokeWidth="1.4" />
        </g>

        {/* Graduation Cap resting atop the Books */}
        <g className="cartoon-anim-cap" filter={`url(#pb-sh-${uid})`}>
          <path d="M250 72V86C250 91 263 95 278 95C293 95 306 91 306 86V72" fill="#156359" />
          <polygon points="278,44 334,63 278,82 222,63" fill={`url(#pb-cap-${uid})`} stroke="#80CBC4" strokeWidth="1.4" />
          <circle cx="278" cy="62" r="3.4" fill="#FBBF24" />
          <path d="M278 62C300 65 316 70 318 86" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="315" y="84" width="6" height="12" rx="3" fill="#FBBF24" />
        </g>

        {/* Gentle Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M214 54L216 59L221 61L216 63L214 68L212 63L207 61L212 59L214 54Z" fill="#FBBF24" />
          <path d="M388 38L389.6 42L393.6 43.6L389.6 45.2L388 49.2L386.4 45.2L382.4 43.6L386.4 42L388 38Z" fill="#00897B" />
          <circle cx="298" cy="28" r="2.6" fill="#FF8585" />
        </g>
      </svg>
    </span>
  );
};

