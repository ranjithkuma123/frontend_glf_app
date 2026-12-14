import React, { useId } from 'react';
import type { CsrFocusIconKey } from '../../data/csr.ts';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

export interface CsrIllustrationProps {
  className?: string;
}

/**
 * Glossy 2D/3D-style animated CSR hero artwork matching the Give Laurels
 * Foundation visual reference: warm hands cradling a thriving green sprout
 * surrounded by four glowing floating icon medallions (community, education,
 * heart-in-hands, open book).
 */
export const CsrHeroIllustration: React.FC<CsrIllustrationProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`cartoon-icon-root pointer-events-none select-none inline-flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 198 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={`csr-halo-${uid}`} cx="52%" cy="54%" r="48%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.62" />
            <stop offset="38%" stopColor="#FF8585" stopOpacity="0.34" />
            <stop offset="72%" stopColor="#38BDF8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#00695C" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`leaf-l-${uid}`} x1="74" y1="64" x2="104" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BEF264" />
            <stop offset="55%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id={`leaf-r-${uid}`} x1="100" y1="54" x2="134" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="55%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <linearGradient id={`soil-${uid}`} x1="74" y1="96" x2="128" y2="116" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#92400E" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
          <linearGradient id={`hand-l-${uid}`} x1="46" y1="92" x2="100" y2="138" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="48%" stopColor="#FDBA74" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={`hand-r-${uid}`} x1="154" y1="92" x2="102" y2="138" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="48%" stopColor="#FDBA74" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>

          <linearGradient id={`orb-blue-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`orb-pink-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`orb-violet-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>

          <filter id={`csr-sh-${uid}`} x="-20%" y="-20%" width="140%" height="145%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#003B31" floodOpacity="0.34" />
          </filter>
        </defs>

        {/* Central radiant halo behind sprout */}
        <ellipse cx="101" cy="82" rx="76" ry="58" fill={`url(#csr-halo-${uid})`} />

        {/* Soft orbital ring */}
        <path
          d="M34 86 A 68 68 0 0 1 168 86"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="4 5"
          fill="none"
        />

        {/* Floating sparkles */}
        <g className="cartoon-anim-sparkle">
          <circle cx="52" cy="40" r="2.6" fill="#FEF08A" />
          <circle cx="152" cy="40" r="2.6" fill="#FF8585" />
          <circle cx="101" cy="18" r="2.4" fill="#FFFFFF" fillOpacity="0.88" />
          <path
            d="M178 46 L179.6 50 L184 51.5 L179.6 53 L178 57 L176.4 53 L172 51.5 L176.4 50 Z"
            fill="#FEF08A"
          />
        </g>

        {/* 4 Floating Circular Icon Medallions */}
        <g className="cartoon-anim-calendar" filter={`url(#csr-sh-${uid})`}>
          {/* Left: Community / People Orb */}
          <g transform="translate(30 74)">
            <circle cx="0" cy="0" r="19" fill={`url(#orb-violet-${uid})`} stroke="#FFFFFF" strokeOpacity="0.82" strokeWidth="1.6" />
            <circle cx="-4.5" cy="-3.5" r="3.4" fill="#FFFFFF" />
            <circle cx="4.5" cy="-2.5" r="2.8" fill="#E8F9F1" />
            <path d="M-10.5 7.5 C-10.5 3.8 -7.8 1.8 -4.5 1.8 C-1.2 1.8 1.5 3.8 1.5 7.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M1.5 7.5 C1.5 4.8 3.2 3.2 5.6 3.2 C8 3.2 9.8 4.8 9.8 7.5" stroke="#E8F9F1" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Top-Left: Graduation Cap Orb */}
          <g transform="translate(68 30)">
            <circle cx="0" cy="0" r="19" fill={`url(#orb-blue-${uid})`} stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.6" />
            <path d="M0 -8 L11 -3 L0 2 L-11 -3 Z" fill="#FFFFFF" />
            <path d="M-6.5 0.5 V5.5 C-6.5 7.4 -3.6 8.8 0 8.8 C3.6 8.8 6.5 7.4 6.5 5.5 V0.5 L0 3.6 Z" fill="#D9F0EC" />
            <path d="M9.5 -2 V4.5" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* Top-Right: Heart & Care Orb */}
          <g transform="translate(134 30)">
            <circle cx="0" cy="0" r="19" fill={`url(#orb-pink-${uid})`} stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.6" />
            <path
              d="M0 7.5 C-0.5 7.5 -9 1.6 -9 -3.2 C-9 -6.4 -6.6 -8.6 -3.8 -8.6 C-2 -8.6 -0.7 -7.7 0 -6.4 C0.7 -7.7 2 -8.6 3.8 -8.6 C6.6 -8.6 9 -6.4 9 -3.2 C9 1.6 0.5 7.5 0 7.5 Z"
              fill="#FFFFFF"
            />
          </g>

          {/* Right: Open Book Orb */}
          <g transform="translate(170 74)">
            <circle cx="0" cy="0" r="19" fill={`url(#orb-violet-${uid})`} stroke="#FFFFFF" strokeOpacity="0.82" strokeWidth="1.6" />
            <path d="M-10 -5.5 C-6 -7 -2 -6.5 0 -4.5 V7.5 C-2 5.8 -6 5.5 -10 6.8 Z" fill="#FFFFFF" />
            <path d="M10 -5.5 C6 -7 2 -6.5 0 -4.5 V7.5 C2 5.8 6 5.5 10 6.8 Z" fill="#E8F9F1" />
            <line x1="0" y1="-4.5" x2="0" y2="7.5" stroke="#00695C" strokeWidth="1.3" />
          </g>
        </g>

        {/* Central Growing Green Plant + Soil + Cradling Hands */}
        <g className="cartoon-anim-cap" filter={`url(#csr-sh-${uid})`}>
          {/* Stem */}
          <path
            d="M101 102 C101 88 101 76 101 66"
            stroke="#22C55E"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Left Leaf */}
          <path
            d="M100 84 C84 82 70 72 72 56 C86 54 98 64 100 84 Z"
            fill={`url(#leaf-l-${uid})`}
            stroke="#ECFCCB"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M97 80 C88 74 82 67 76 60" stroke="#ECFCCB" strokeOpacity="0.6" strokeWidth="1.3" strokeLinecap="round" />

          {/* Right Leaf */}
          <path
            d="M102 82 C104 62 118 52 132 54 C133 70 119 82 102 82 Z"
            fill={`url(#leaf-r-${uid})`}
            stroke="#ECFCCB"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M105 78 C113 71 120 65 127 58" stroke="#ECFCCB" strokeOpacity="0.6" strokeWidth="1.3" strokeLinecap="round" />

          {/* Soil Mound */}
          <path
            d="M74 109 C78 96 90 93 101 93 C112 93 124 96 128 109 C122 116 80 116 74 109 Z"
            fill={`url(#soil-${uid})`}
          />
          <ellipse cx="94" cy="100" rx="5" ry="2.2" fill="#B45309" fillOpacity="0.55" />

          {/* Left Cradling Hand */}
          <path
            d="M46 95 C49 91 56 93 63 101 L76 112 C84 117 95 118 101 117 V133 C84 134 69 128 57 116 C49 108 44 100 46 95 Z"
            fill={`url(#hand-l-${uid})`}
            stroke="#FFFBEB"
            strokeOpacity="0.7"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Right Cradling Hand */}
          <path
            d="M156 95 C153 91 146 93 139 101 L126 112 C118 117 107 118 101 117 V133 C118 134 133 128 145 116 C153 108 158 100 156 95 Z"
            fill={`url(#hand-r-${uid})`}
            stroke="#FFFBEB"
            strokeOpacity="0.7"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
};

/**
 * Glossy 2D/3D cartoon partnership handshake illustration with violet & purple
 * cuffs and golden celebration rays.
 */
export const CsrHandshakeIllustration: React.FC<CsrIllustrationProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`cartoon-icon-root pointer-events-none select-none inline-flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 132 82"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`hs-sleeve-l-${uid}`} x1="4" y1="28" x2="36" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`hs-sleeve-r-${uid}`} x1="94" y1="28" x2="128" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#0D675B" />
          </linearGradient>
          <linearGradient id={`hs-skin-a-${uid}`} x1="34" y1="32" x2="90" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="55%" stopColor="#FDBA74" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={`hs-skin-b-${uid}`} x1="44" y1="30" x2="98" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FED7AA" />
            <stop offset="55%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>

        {/* Golden celebration rays */}
        <g className="cartoon-anim-sparkle">
          <path d="M66 6 V19" stroke="#FBBF24" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M48 11 L55 21" stroke="#F59E0B" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M84 11 L77 21" stroke="#F59E0B" strokeWidth="3.6" strokeLinecap="round" />
        </g>

        <g className="cartoon-anim-calendar">
          {/* Left Violet Sleeve + White Cuff */}
          <path d="M6 46 L26 28 L42 46 L22 64 Z" fill={`url(#hs-sleeve-l-${uid})`} stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M25 32 L32 26 L46 42 L39 48 Z" fill="#FFFFFF" stroke="#E8F9F1" strokeWidth="1" />

          {/* Right Deep Purple Sleeve + White Cuff */}
          <path d="M126 46 L106 28 L90 46 L110 64 Z" fill={`url(#hs-sleeve-r-${uid})`} stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M107 32 L100 26 L86 42 L93 48 Z" fill="#FFFFFF" stroke="#E8F9F1" strokeWidth="1" />

          {/* Right Hand Base */}
          <path
            d="M95 41 L78 30 C72 27 65 29 59 34 L48 44 C45 47 46 51 49 52 L65 65 C70 69 78 68 83 63 L98 48 Z"
            fill={`url(#hs-skin-b-${uid})`}
          />

          {/* Left Hand Clasping Over */}
          <path
            d="M36 42 L54 31 C60 28 66 30 71 34 L86 47 C89 50 88 55 84 57 C81 58 78 57 76 55 L64 46 L52 57 L36 42 Z"
            fill={`url(#hs-skin-a-${uid})`}
            stroke="#FFFBEB"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />

          {/* Interlocked Fingers */}
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={51 + i * 7.5}
              y={52 + (i % 2) * 2}
              width="8.5"
              height="12"
              rx="4.25"
              transform={`rotate(-28 ${51 + i * 7.5} ${52 + (i % 2) * 2})`}
              fill={`url(#hs-skin-a-${uid})`}
              stroke="#C2410C"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          ))}
        </g>
      </svg>
    </span>
  );
};

/**
 * Six glossy 2D cartoon icons matching each CSR Focus Area card.
 */
export const CsrFocusIllustration: React.FC<{
  iconKey: CsrFocusIconKey;
  className?: string;
}> = ({ iconKey, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  switch (iconKey) {
    case 'education':
      return (
        <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`f-ed-bg-${uid}`} x1="0" y1="0" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F2FBF7" />
              <stop offset="100%" stopColor="#C5E6D9" />
            </linearGradient>
            <linearGradient id={`f-ed-cap-${uid}`} x1="10" y1="10" x2="40" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#004D40" />
            </linearGradient>
          </defs>
          <circle cx="26" cy="26" r="25" fill={`url(#f-ed-bg-${uid})`} />
          {/* Stacked Books */}
          <rect x="13" y="31" width="26" height="6.5" rx="3" fill="#00695C" />
          <rect x="15" y="32.5" width="22" height="2" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <rect x="15" y="25.5" width="22" height="5.5" rx="2.5" fill="#00897B" />
          {/* Graduation Cap */}
          <path d="M26 11 L41 18 L26 25 L11 18 Z" fill={`url(#f-ed-cap-${uid})`} stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M38 19.5 V27" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="38" cy="28.5" r="2" fill="#FBBF24" />
        </svg>
      );

    case 'skills':
      return (
        <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`f-sk-bg-${uid}`} x1="0" y1="0" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EDF8F6" />
              <stop offset="100%" stopColor="#D9F0EC" />
            </linearGradient>
            <linearGradient id={`f-sk-bar-${uid}`} x1="14" y1="14" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <circle cx="26" cy="26" r="25" fill={`url(#f-sk-bg-${uid})`} />
          <rect x="13" y="27" width="6" height="11" rx="2.5" fill="#93C5FD" />
          <rect x="22" y="22" width="6" height="16" rx="2.5" fill="#3B82F6" />
          <rect x="31" y="16" width="6" height="22" rx="2.5" fill={`url(#f-sk-bar-${uid})`} />
          <path d="M14 22 L24 16 L35 12" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 11.5 H36 V16.5" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'women':
      return (
        <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`f-wm-bg-${uid}`} x1="0" y1="0" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF1F7" />
              <stop offset="100%" stopColor="#FFF0F0" />
            </linearGradient>
            <linearGradient id={`f-wm-fg-${uid}`} x1="14" y1="12" x2="38" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF8585" />
              <stop offset="100%" stopColor="#E85555" />
            </linearGradient>
          </defs>
          <circle cx="26" cy="26" r="25" fill={`url(#f-wm-bg-${uid})`} />
          <circle cx="26" cy="18.5" r="6" fill={`url(#f-wm-fg-${uid})`} />
          <path d="M15 37 C15 30 19.5 26.5 26 26.5 C32.5 26.5 37 30 37 37" fill={`url(#f-wm-fg-${uid})`} />
          <path
            d="M37 22 C36.6 22 32 19 32 16.5 C32 15 33.2 14 34.6 14 C35.6 14 36.4 14.5 37 15.2 C37.6 14.5 38.4 14 39.4 14 C40.8 14 42 15 42 16.5 C42 19 37.4 22 37 22 Z"
            fill="#F59E0B"
            stroke="#FFFFFF"
            strokeWidth="1"
          />
        </svg>
      );

    case 'science':
      return (
        <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`f-sc-bg-${uid}`} x1="0" y1="0" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="100%" stopColor="#CFFAFE" />
            </linearGradient>
            <linearGradient id={`f-sc-liq-${uid}`} x1="18" y1="26" x2="36" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#0891B2" />
            </linearGradient>
          </defs>
          <circle cx="26" cy="26" r="25" fill={`url(#f-sc-bg-${uid})`} />
          <path d="M21 13 H31 M23 13 V21 L15 35 C14.2 36.5 15.2 38.5 17 38.5 H35 C36.8 38.5 37.8 36.5 37 35 L29 21 V13" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="#FFFFFF" />
          <path d="M18.5 29.5 H33.5 L35.8 34.8 C36.3 35.8 35.6 37 34.4 37 H17.6 C16.4 37 15.7 35.8 16.2 34.8 Z" fill={`url(#f-sc-liq-${uid})`} />
          <circle cx="24" cy="33" r="1.7" fill="#FFFFFF" />
          <circle cx="29" cy="31.5" r="1.3" fill="#FFFFFF" />
          <circle cx="35" cy="16" r="2.2" fill="#F59E0B" />
        </svg>
      );

    case 'teachers':
      return (
        <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`f-tc-bg-${uid}`} x1="0" y1="0" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <linearGradient id={`f-tc-fg-${uid}`} x1="12" y1="14" x2="40" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <circle cx="26" cy="26" r="25" fill={`url(#f-tc-bg-${uid})`} />
          <rect x="13" y="15" width="26" height="17" rx="4" fill="#FFFFFF" stroke={`url(#f-tc-fg-${uid})`} strokeWidth="2.2" />
          <line x1="18" y1="21" x2="30" y2="21" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="18" y1="26" x2="26" y2="26" stroke="#FCD34D" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="26" cy="37" r="3" fill={`url(#f-tc-fg-${uid})`} />
          <path d="M21 38 L26 32 L31 38" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'community':
      return (
        <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={`f-cm-bg-${uid}`} x1="0" y1="0" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDF2F8" />
              <stop offset="100%" stopColor="#E8F9F1" />
            </linearGradient>
            <linearGradient id={`f-cm-fg-${uid}`} x1="12" y1="12" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="100%" stopColor="#00897B" />
            </linearGradient>
          </defs>
          <circle cx="26" cy="26" r="25" fill={`url(#f-cm-bg-${uid})`} />
          <path
            d="M26 22 C25.6 22 20.5 18.6 20.5 15.6 C20.5 13.7 22 12.5 23.7 12.5 C24.8 12.5 25.6 13.1 26 13.9 C26.4 13.1 27.2 12.5 28.3 12.5 C30 12.5 31.5 13.7 31.5 15.6 C31.5 18.6 26.4 22 26 22 Z"
            fill="#FF6B6B"
          />
          <circle cx="17" cy="26.5" r="3.2" fill="#00897B" />
          <circle cx="35" cy="26.5" r="3.2" fill="#00897B" />
          <circle cx="26" cy="25.5" r="3.8" fill={`url(#f-cm-fg-${uid})`} />
          <path d="M12 37 C12 33.2 14.3 31 17 31 C19 31 20.5 32 21.3 33.5" stroke="#00897B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 37 C40 33.2 37.7 31 35 31 C33 31 31.5 32 30.7 33.5" stroke="#00897B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M19.5 38 C19.5 33.5 22.3 31 26 31 C29.7 31 32.5 33.5 32.5 38" fill={`url(#f-cm-fg-${uid})`} />
        </svg>
      );
  }
};
