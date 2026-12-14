import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';
import type { CartoonIconProps } from './ProgramsCartoonIcon.tsx';

/**
 * 1. Talent Search — 2D cartoon violet & rose-pink archery target with bullseye
 * arrow, sleek magnifying glass accent, and twinkling amber achievement sparkles.
 */
export const TalentSearchCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 112 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`ts-outer-${uid}`} x1="22" y1="18" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`ts-pink-${uid}`} x1="34" y1="30" x2="68" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`ts-lens-${uid}`} x1="16" y1="48" x2="40" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#E6F5F3" />
            <stop offset="100%" stopColor="#80CBC4" />
          </linearGradient>
          <filter id={`ts-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#004D40" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="56" cy="84" rx="28" ry="5.5" fill="#00695C" fillOpacity="0.14" />

        <g filter={`url(#ts-sh-${uid})`}>
          {/* 3D Extruded Target Rim */}
          <g className="cartoon-anim-book">
            <circle cx="56" cy="52" r="29" fill="#004D40" />
            <circle cx="53.5" cy="49.5" r="28" fill={`url(#ts-outer-${uid})`} stroke="#003D33" strokeWidth="1.4" />
            <circle cx="53.5" cy="49.5" r="21" fill="#FFFFFF" />
            <circle cx="53.5" cy="49.5" r="15" fill={`url(#ts-pink-${uid})`} />
            <circle cx="53.5" cy="49.5" r="9.5" fill="#FFFFFF" />
            <circle cx="53.5" cy="49.5" r="5" fill="#FF6B6B" />
            {/* Specular sheen arc */}
            <path
              d="M34 36C39 28 49 24.5 58 25.5"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeOpacity="0.45"
            />
          </g>

          {/* Bullseye Arrow with Amber & Violet Fletching */}
          <g className="cartoon-anim-cap">
            {/* Arrow Shaft */}
            <path
              d="M54 49L89 16"
              stroke="#172B27"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M54 49L88 17"
              stroke="#00695C"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Arrow Tip tucked into center */}
            <circle cx="53.5" cy="49.5" r="2.6" fill="#172B27" />
            {/* Top Amber Feather */}
            <path
              d="M78 26.5L78.5 14L89.5 15.5L86 20Z"
              fill="#F59E0B"
              stroke="#B45309"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Lower Violet-Amber Feather */}
            <path
              d="M78 26.5L91 27L90 16L85.5 19.5Z"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          </g>

          {/* Compact 2D Cartoon Magnifying Glass Badge at Lower-Left */}
          <g className="cartoon-anim-figures">
            <path
              d="M22 72L13 82"
              stroke="#004D40"
              strokeWidth="5.2"
              strokeLinecap="round"
            />
            <circle
              cx="29"
              cy="64"
              r="11.5"
              fill={`url(#ts-lens-${uid})`}
              stroke="#00695C"
              strokeWidth="3"
            />
            <path
              d="M24 59.5C25.5 57.5 28 56.5 30.8 57"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Twinkling Amber Achievement Sparks */}
        <g className="cartoon-anim-sparkle">
          <path d="M18 22L24 27" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M12 31L20 33" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <path d="M25 14L27.5 21.5" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M96 42L98 46L102 48L98 50L96 54L94 50L90 48L94 46L96 42Z" fill="#FF6B6B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2. Digital Assessment Platform — 2D cartoon angled violet-blue laptop
 * displaying a crisp assessment checklist with vibrant checkmarks & sparks.
 */
export const DigitalAssessmentCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 116 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`da-frame-${uid}`} x1="28" y1="14" x2="100" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`da-base-${uid}`} x1="12" y1="68" x2="102" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6F5F3" />
            <stop offset="55%" stopColor="#80CBC4" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`da-chk1-${uid}`} x1="40" y1="28" x2="54" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`da-chk2-${uid}`} x1="38" y1="45" x2="52" y2="59" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#00897B" />
          </linearGradient>
          <filter id={`da-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#2563EB" floodOpacity="0.22" />
          </filter>
        </defs>

        <ellipse cx="58" cy="84" rx="38" ry="5.5" fill="#2563EB" fillOpacity="0.13" />

        <g filter={`url(#da-sh-${uid})`} className="cartoon-anim-book">
          {/* Laptop Screen Lid */}
          <path
            d="M34 21C34.8 17.5 38 15 41.6 15H96.5C100.5 15 103.4 18.6 102.6 22.5L94.5 64C93.8 67.5 90.8 70 87.2 70H29.5C25.6 70 22.8 66.4 23.6 62.6L34 21Z"
            fill={`url(#da-frame-${uid})`}
            stroke="#003D33"
            strokeWidth="1.5"
          />

          {/* Bright White Assessment Screen */}
          <path
            d="M38.2 24C38.8 21.8 40.8 20.2 43 20.2H92.5C95 20.2 96.8 22.5 96.2 25L89.6 59.5C89 61.8 87 63.5 84.6 63.5H34.2C31.7 63.5 29.9 61.2 30.5 58.7L38.2 24Z"
            fill="#FFFFFF"
          />

          {/* Row 1 Checkmark & Progress Line */}
          <g className="cartoon-anim-date">
            <rect x="42" y="29" width="12" height="12" rx="3.5" fill={`url(#da-chk1-${uid})`} />
            <path d="M45 35L47.3 37.4L51.5 32.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="59" y="31" width="28" height="4" rx="2" fill="#93C5FD" />
          <rect x="59" y="38" width="20" height="3.2" rx="1.6" fill="#E6F5F3" />

          {/* Row 2 Checkmark & Progress Line */}
          <g className="cartoon-anim-date" style={{ animationDelay: '0.45s' }}>
            <rect x="38.5" y="45.5" width="12" height="12" rx="3.5" fill={`url(#da-chk2-${uid})`} />
            <path d="M41.5 51.5L43.8 53.9L48 49" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x="55.5" y="47.5" width="27" height="4" rx="2" fill="#80CBC4" />
          <rect x="55.5" y="54.5" width="18" height="3.2" rx="1.6" fill="#E8F9F1" />

          {/* Sleek Laptop Keyboard Base */}
          <path
            d="M19 69.5H93.5L103 77.2C104.6 78.5 103.7 81 101.6 81H13.5C11.4 81 10.5 78.6 12 77.2L19 69.5Z"
            fill={`url(#da-base-${uid})`}
            stroke="#004D40"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <rect x="46" y="73" width="22" height="3" rx="1.5" fill="#00695C" fillOpacity="0.45" />
        </g>

        {/* Digital Technology Sparks */}
        <g className="cartoon-anim-sparkle">
          <path d="M18 16L25 22" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M12 26L21 28.5" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <path d="M25 8L27.5 16" stroke="#06B6D4" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 3. Merit Scholarships — 2D cartoon stacked books topped with a gently
 * floating graduation cap, gleaming golden-amber award medal, and sparkles.
 */
export const MeritScholarshipsCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 112 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`ms-bk1-${uid}`} x1="18" y1="62" x2="84" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`ms-bk2-${uid}`} x1="18" y1="46" x2="84" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`ms-cap-${uid}`} x1="20" y1="16" x2="88" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`ms-medal-${uid}`} x1="68" y1="48" x2="96" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <filter id={`ms-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#E85555" floodOpacity="0.24" />
          </filter>
        </defs>

        <ellipse cx="56" cy="86" rx="34" ry="5.5" fill="#FF6B6B" fillOpacity="0.14" />

        <g filter={`url(#ms-sh-${uid})`}>
          {/* Stacked Books */}
          <g className="cartoon-anim-book">
            {/* Bottom Blue Book */}
            <path
              d="M20 65.5C20 62.6 22.6 60.5 25.5 61L76 70C78.8 70.5 80.6 73 80.2 75.8C79.8 78.6 77.2 80.5 74.4 80L24 71.2C21.5 70.8 20 68.2 20 65.5Z"
              fill={`url(#ms-bk1-${uid})`}
              stroke="#1D4ED8"
              strokeWidth="1.3"
            />
            <path d="M24.5 65L74 73.6L73.5 77L24 68.4Z" fill="#E6F5F3" />

            {/* Top Rose-Pink Book */}
            <path
              d="M22 50.5C22 47.6 24.6 45.5 27.6 46L78 55.2C80.8 55.8 82.6 58.3 82.2 61.1C81.8 63.9 79.2 65.8 76.3 65.2L26 56.2C23.5 55.7 22 53.2 22 50.5Z"
              fill={`url(#ms-bk2-${uid})`}
              stroke="#A82626"
              strokeWidth="1.3"
            />
            <path d="M26.5 50L76 58.8L75.5 62.2L26 53.4Z" fill="#FFF0F0" />
          </g>

          {/* Floating Graduation Mortarboard Cap */}
          <g className="cartoon-anim-cap">
            <path
              d="M35 32L52 26.5L69 32V42C69 45.5 61.4 48 52 48C42.6 48 35 45.5 35 42V32Z"
              fill="#004D40"
              stroke="#003B31"
              strokeWidth="1.3"
            />
            <path
              d="M52 14L86 25.6C87.8 26.2 87.8 28.6 86 29.2L52 41L18 29.2C16.2 28.6 16.2 26.2 18 25.6L52 14Z"
              fill={`url(#ms-cap-${uid})`}
              stroke="#003B31"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M32 26.5L52 19.6L71 26.2" stroke="#E8F9F1" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.6" />
            <circle cx="52" cy="26.5" r="2.6" fill="#FDE68A" />
            <path d="M54 26.8C64 28 73 32 76 38.5L77 48" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          </g>

          {/* Gleaming Scholarship Award Medal with Ribbons */}
          <g className="cartoon-anim-heart">
            <path d="M74 73L69 87L76.5 83.5L81 88L82 74Z" fill="#FF6B6B" stroke="#A82626" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M84 73L92 87L85 84L81 88L79 74Z" fill="#00897B" stroke="#004D40" strokeWidth="1.1" strokeLinejoin="round" />
            <circle cx="80" cy="63" r="14" fill={`url(#ms-medal-${uid})`} stroke="#B45309" strokeWidth="1.4" />
            <circle cx="80" cy="63" r="10.2" fill="#FEF3C7" fillOpacity="0.35" stroke="#FFFBEB" strokeWidth="1.1" />
            <path
              d="M80 56L82 60.2L86.6 60.8L83.2 64L84.1 68.5L80 66.3L75.9 68.5L76.8 64L73.4 60.8L78 60.2L80 56Z"
              fill="#FFFFFF"
            />
          </g>
        </g>

        {/* Celebration Sparks */}
        <g className="cartoon-anim-sparkle">
          <path d="M89 10L93 17" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M97 16L91 21" stroke="#FF6B6B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="18" r="2.4" fill="#F59E0B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 4. Career Development — 2D cartoon ascending emerald/blue/violet growth bars,
 * bold rose-pink rising arrow, professional purple briefcase, and sparkles.
 */
export const CareerDevelopmentCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 116 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`cd-b1-${uid}`} x1="22" y1="48" x2="36" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <linearGradient id={`cd-b2-${uid}`} x1="40" y1="38" x2="54" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`cd-b3-${uid}`} x1="58" y1="26" x2="74" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`cd-arrow-${uid}`} x1="20" y1="48" x2="90" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="55%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`cd-case-${uid}`} x1="56" y1="50" x2="100" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00695C" />
            <stop offset="55%" stopColor="#004D40" />
            <stop offset="100%" stopColor="#172B27" />
          </linearGradient>
          <filter id={`cd-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#10B981" floodOpacity="0.2" />
          </filter>
        </defs>

        <ellipse cx="60" cy="84" rx="38" ry="5.5" fill="#10B981" fillOpacity="0.14" />

        <g filter={`url(#cd-sh-${uid})`}>
          {/* Ascending Growth Bars */}
          <g className="cartoon-anim-book">
            <rect x="22" y="52" width="14" height="24" rx="4.5" fill={`url(#cd-b1-${uid})`} stroke="#047857" strokeWidth="1.2" />
            <rect x="41" y="42" width="14" height="34" rx="4.5" fill={`url(#cd-b2-${uid})`} stroke="#1D4ED8" strokeWidth="1.2" />
            <rect x="60" y="30" width="15" height="46" rx="4.5" fill={`url(#cd-b3-${uid})`} stroke="#004D40" strokeWidth="1.2" />
            {/* Bar top highlights */}
            <path d="M26 56V70" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.4" />
            <path d="M45 46V70" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.4" />
            <path d="M64 35V62" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.4" />
          </g>

          {/* Sweeping Upward Growth Arrow */}
          <g className="cartoon-anim-cap">
            <path
              d="M21 44C38 41 56 32 76 17"
              stroke={`url(#cd-arrow-${uid})`}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M66 13.5L83.5 11.5L78.5 28L74.5 21.5L66 13.5Z"
              fill="#FF6B6B"
              stroke="#A82626"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>

          {/* Professional 2D Cartoon Briefcase with Amber Clasp */}
          <g className="cartoon-anim-figures">
            {/* Handle */}
            <path
              d="M70 53V49C70 47 71.6 45.5 73.6 45.5H83.4C85.4 45.5 87 47 87 49V53"
              stroke="#004D40"
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Briefcase Body */}
            <rect
              x="57"
              y="52.5"
              width="43"
              height="29"
              rx="7"
              fill={`url(#cd-case-${uid})`}
              stroke="#172B27"
              strokeWidth="1.4"
            />
            {/* Top Flap */}
            <path
              d="M57.8 59C57.8 55.4 60.7 52.8 64.2 52.8H92.8C96.3 52.8 99.2 55.4 99.2 59V62C99.2 64.6 97.2 66.5 94.6 66.5H62.4C59.8 66.5 57.8 64.6 57.8 62V59Z"
              fill="#00796B"
              fillOpacity="0.42"
            />
            {/* Golden-Amber Clasp */}
            <rect x="74.5" y="62.5" width="8" height="7" rx="2" fill="#F59E0B" stroke="#B45309" strokeWidth="1" />
          </g>
        </g>

        {/* Growth Sparks */}
        <g className="cartoon-anim-sparkle">
          <path d="M21 17L26 24" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <path d="M13 26L21 28.5" stroke="#10B981" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M29 12L30.5 19" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};
