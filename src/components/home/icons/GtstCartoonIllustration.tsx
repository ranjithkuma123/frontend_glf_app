import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';
import type { CartoonIconProps } from './ProgramsCartoonIcon.tsx';

/**
 * Bottom-right photo corner 2D cartoon illustration for GTST+ 2026:
 * Stacked violet & pink hardcover books topped with a gently floating
 * graduation mortarboard cap, laurel sprigs, and twinkling sparkles.
 */
export const GtstPhotoCornerBooks: React.FC<CartoonIconProps> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`gt-bk-p-${uid}`} x1="18" y1="68" x2="84" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`gt-bk-b-${uid}`} x1="16" y1="54" x2="84" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`gt-bk-v-${uid}`} x1="18" y1="42" x2="82" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`gt-cap-${uid}`} x1="20" y1="14" x2="82" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <filter id={`gt-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#003B31" floodOpacity="0.28" />
          </filter>
        </defs>

        <g filter={`url(#gt-sh-${uid})`}>
          {/* Stacked Books (Pink bottom, Cyan/Blue middle, Violet top) */}
          <g className="cartoon-anim-book">
            {/* Bottom Rose-Pink Book */}
            <path
              d="M21 71C21 68.4 23.4 66.5 26 67L75 74.2C77.8 74.6 79.6 76.9 79.2 79.6C78.8 82.2 76.4 84 73.8 83.6L25 76.5C22.6 76.1 21 73.7 21 71Z"
              fill={`url(#gt-bk-p-${uid})`}
              stroke="#A82626"
              strokeWidth="1.2"
            />
            <path d="M25.5 70.6L73 77.5L72.6 80.5L25 73.6Z" fill="#FFF0F0" />

            {/* Middle Blue/Cyan Book */}
            <path
              d="M19 58.5C19 55.8 21.4 53.8 24.2 54.3L76 62C78.8 62.4 80.6 64.9 80.2 67.6C79.8 70.4 77.3 72.2 74.5 71.8L23 64.2C20.5 63.8 19 61.3 19 58.5Z"
              fill={`url(#gt-bk-b-${uid})`}
              stroke="#1D4ED8"
              strokeWidth="1.2"
            />
            <path d="M23.8 58L74 65.4L73.6 68.5L23.4 61.1Z" fill="#E6F5F3" />

            {/* Top Royal Violet Book */}
            <path
              d="M22 46.5C22 43.8 24.4 42 27.2 42.4L74.5 49.6C77.2 50 79 52.4 78.6 55.2C78.2 57.9 75.8 59.8 73 59.3L26 52.1C23.5 51.7 22 49.2 22 46.5Z"
              fill={`url(#gt-bk-v-${uid})`}
              stroke="#003D33"
              strokeWidth="1.2"
            />
            <path d="M26.5 46L72.5 53L72 56L26 49Z" fill="#E8F9F1" />
          </g>

          {/* Gently Floating Graduation Mortarboard Cap with Soft Amber Tassel */}
          <g className="cartoon-anim-cap">
            <path
              d="M34 31L50 25.5L66 31V40.5C66 43.8 58.8 46.2 50 46.2C41.2 46.2 34 43.8 34 40.5V31Z"
              fill="#004D40"
              stroke="#003B31"
              strokeWidth="1.2"
            />
            <path
              d="M50 14L82 25.2C83.8 25.9 83.8 28.2 82 28.8L50 40.2L18 28.8C16.2 28.2 16.2 25.9 18 25.2L50 14Z"
              fill={`url(#gt-cap-${uid})`}
              stroke="#003B31"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M31 26L50 19.2L68 25.6" stroke="#E8F9F1" strokeWidth="1.7" strokeLinecap="round" strokeOpacity="0.65" />
            <circle cx="50" cy="26.2" r="2.6" fill="#FDE68A" stroke="#F59E0B" strokeWidth="0.8" />
            {/* Warm Soft Amber Tassel */}
            <path d="M52 26.5C61 27.6 69 31.2 71.2 36.8L71.8 47.5" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="71.8" cy="50.5" rx="3.1" ry="4.6" fill="#F59E0B" stroke="#B45309" strokeWidth="0.9" />
          </g>
        </g>

        {/* Subtle Amber & White Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M84 18L85.8 22L89.8 23.8L85.8 25.6L84 29.6L82.2 25.6L78.2 23.8L82.2 22L84 18Z" fill="#F59E0B" />
          <circle cx="19" cy="40" r="2.2" fill="#00897B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Floating 2D cartoon scholarship trophy framed by laurel branches & sparkles,
 * perched on the top-right corner of the GTST+ lavender info panel.
 */
export const GtstInfoTrophy: React.FC<CartoonIconProps> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 92 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`tr-cup-${uid}`} x1="26" y1="14" x2="66" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B7DFD1" />
            <stop offset="48%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`tr-base-${uid}`} x1="30" y1="58" x2="62" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#003D33" />
          </linearGradient>
          <filter id={`tr-sh-${uid}`} x="-14%" y="-14%" width="128%" height="128%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#004D40" floodOpacity="0.26" />
          </filter>
        </defs>

        {/* Left & Right Laurel Sprigs */}
        <g className="cartoon-anim-leaf-left">
          <path d="M26 65C14 58 10 44 15 30" stroke="#00897B" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="13" cy="48" rx="5.2" ry="2.4" transform="rotate(-35 13 48)" fill="#26A69A" />
          <ellipse cx="14" cy="36" rx="4.8" ry="2.2" transform="rotate(-15 14 36)" fill="#80CBC4" />
          <ellipse cx="19" cy="58" rx="5.2" ry="2.4" transform="rotate(-55 19 58)" fill="#00897B" />
        </g>

        <g className="cartoon-anim-leaf-right">
          <path d="M66 65C78 58 82 44 77 30" stroke="#00897B" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="79" cy="48" rx="5.2" ry="2.4" transform="rotate(35 79 48)" fill="#26A69A" />
          <ellipse cx="78" cy="36" rx="4.8" ry="2.2" transform="rotate(15 78 36)" fill="#80CBC4" />
          <ellipse cx="73" cy="58" rx="5.2" ry="2.4" transform="rotate(55 73 58)" fill="#00897B" />
        </g>

        {/* Gleaming Trophy Cup */}
        <g className="cartoon-anim-cap" filter={`url(#tr-sh-${uid})`}>
          {/* Handles */}
          <path d="M30 24C21 24 20 38 31 41" stroke="#00695C" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M62 24C71 24 72 38 61 41" stroke="#00695C" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Cup Body */}
          <path
            d="M29 18H63V34C63 44.5 55.5 52 46 52C36.5 52 29 44.5 29 34V18Z"
            fill={`url(#tr-cup-${uid})`}
            stroke="#004D40"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Rim */}
          <rect x="27" y="15.5" width="38" height="4.8" rx="2.4" fill="#E8F9F1" stroke="#00695C" strokeWidth="1.3" />
          {/* Star Emblem on Cup */}
          <path
            d="M46 26L48.4 31L54 31.8L49.9 35.6L50.9 41L46 38.4L41.1 41L42.1 35.6L38 31.8L43.6 31L46 26Z"
            fill="#FFFFFF"
            fillOpacity="0.95"
          />
          {/* Glossy Reflection */}
          <path d="M34 23V36" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.45" />
          {/* Stem & Pedestal */}
          <rect x="42.5" y="51.5" width="7" height="10" rx="2" fill="#004D40" />
          <rect x="33" y="60.5" width="26" height="6.5" rx="3" fill={`url(#tr-base-${uid})`} stroke="#003B31" strokeWidth="1.2" />
          <rect x="29" y="66.5" width="34" height="6.5" rx="3.2" fill="#00695C" stroke="#003D33" strokeWidth="1.2" />
        </g>

        {/* Twinkling Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M74 12L75.8 16L80 17.8L75.8 19.6L74 23.6L72.2 19.6L68 17.8L72.2 16L74 12Z" fill="#FF6B6B" />
          <path d="M18 16L19.4 19L22.4 20.4L19.4 21.8L18 24.8L16.6 21.8L13.6 20.4L16.6 19L18 16Z" fill="#00897B" />
        </g>
      </svg>
    </span>
  );
};

export const GtstCartoonIllustration = GtstPhotoCornerBooks;
