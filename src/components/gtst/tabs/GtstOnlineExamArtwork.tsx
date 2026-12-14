import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * Hero left 2D cartoon illustration: GTST+ laptop with graduation cap & stacked books.
 */
export const GtstOnlineHeroLaptopCapIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[86px] h-[68px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 112 86" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`ohl-scr-${uid}`} x1="14" y1="22" x2="72" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`ohl-cap-${uid}`} x1="34" y1="6" x2="88" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <filter id={`ohl-sh-${uid}`} x="-20%" y="-20%" width="145%" height="145%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#172B27" floodOpacity="0.34" />
          </filter>
        </defs>

        {/* Laptop */}
        <g className="cartoon-anim-book" filter={`url(#ohl-sh-${uid})`}>
          <rect x="14" y="24" width="58" height="39" rx="7" fill="#004D40" stroke="#B7DFD1" strokeWidth="1.5" />
          <rect x="18.5" y="28.5" width="49" height="30" rx="4" fill={`url(#ohl-scr-${uid})`} />
          <text
            x="43"
            y="47"
            textAnchor="middle"
            fill="#004D40"
            fontSize="12"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            GTST+
          </text>
          {/* Keyboard base */}
          <path d="M8 65H78L71 76H15L8 65Z" fill="#B7DFD1" stroke="#FFFFFF" strokeWidth="1.2" />
          <rect x="33" y="68" width="20" height="3.2" rx="1.6" fill="#26A69A" />
        </g>

        {/* Graduation Cap tilted above laptop */}
        <g className="cartoon-anim-cap" transform="rotate(10 62 20)">
          <path d="M46 21V29C46 32 53 34.5 61 34.5C69 34.5 76 32 76 29V21" fill="#004D40" />
          <polygon points="61,6 89,17 61,27 33,17" fill={`url(#ohl-cap-${uid})`} stroke="#B7DFD1" strokeWidth="1.1" />
          <path d="M61 16C74 17.5 83 21 85 31" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="85" cy="32.5" r="2.6" fill="#FBBF24" />
        </g>

        {/* Mini Stacked Books at bottom right */}
        <g className="cartoon-anim-book">
          <rect x="64" y="62" width="40" height="10" rx="3" fill="#FF6B6B" />
          <rect x="68" y="64.5" width="32" height="5" rx="1.5" fill="#FFF1F7" />
          <rect x="67" y="53" width="36" height="10" rx="3" fill="#F59E0B" />
          <rect x="71" y="55.5" width="28" height="5" rx="1.5" fill="#FFFBEB" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Hero right 2D cartoon illustration: cheerful student taking an online exam on a laptop.
 */
export const GtstOnlineHeroStudentLaptopIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[122px] h-[94px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-end shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 156 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`ohs-skin-${uid}`} x1="78" y1="14" x2="122" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F5B895" />
          </linearGradient>
          <linearGradient id={`ohs-lap-${uid}`} x1="18" y1="68" x2="88" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#B7DFD1" />
          </linearGradient>
        </defs>

        {/* Idea rays & floating sparkles */}
        <g className="cartoon-anim-sparkle" strokeLinecap="round">
          <path d="M40 24L32 16" stroke="#FDE047" strokeWidth="2.5" />
          <path d="M35 35L25 32" stroke="#FBBF24" strokeWidth="2.3" />
          <path d="M37 46L29 50" stroke="#F59E0B" strokeWidth="2.2" />
          <circle cx="144" cy="30" r="2.4" fill="#FDE047" />
          <circle cx="52" cy="14" r="2.2" fill="#CBE8DC" />
        </g>

        {/* Cheerful Student */}
        <g className="cartoon-anim-cap">
          {/* Backpack */}
          <rect x="78" y="64" width="60" height="44" rx="16" fill="#00695C" />
          {/* Shirt */}
          <path d="M76 112V82C76 70 86 64 103 64C120 64 134 72 134 85V112H76Z" fill="#F2FBF7" />
          {/* Yellow Collar & Backpack Straps */}
          <path d="M93 65L103 77L113 65" fill="#FDE047" />
          <path d="M85 68C83 80 82 95 84 112H92C91 95 92 80 93 68H85Z" fill="#00796B" />
          <path d="M117 68C119 80 120 95 118 112H126C127 95 126 80 124 68H117Z" fill="#00796B" />

          {/* Neck & Ears */}
          <rect x="96" y="54" width="13" height="13" rx="6" fill="#F2B48E" />
          <circle cx="80" cy="38" r="5" fill="#F5B895" />
          <circle cx="123" cy="38" r="5" fill="#F5B895" />

          {/* Face */}
          <rect x="81" y="16" width="41" height="42" rx="19" fill={`url(#ohs-skin-${uid})`} />
          {/* Hair */}
          <path d="M79 33C78 17 89 7 105 8C118 9 127 17 126 32C122 25 116 21 106 21C96 21 87 24 79 33Z" fill="#172B27" />

          {/* Eyes & Smile */}
          <ellipse cx="93" cy="36" rx="2.5" ry="3.1" fill="#172B27" />
          <ellipse cx="109.5" cy="36" rx="2.5" ry="3.1" fill="#172B27" />
          <circle cx="93.9" cy="34.9" r="0.95" fill="#FFFFFF" />
          <circle cx="110.4" cy="34.9" r="0.95" fill="#FFFFFF" />
          <ellipse cx="87.5" cy="42" rx="3.2" ry="1.9" fill="#FB7185" fillOpacity="0.35" />
          <ellipse cx="115" cy="42" rx="3.2" ry="1.9" fill="#FB7185" fillOpacity="0.35" />
          <path d="M95 44C98 49 105 49 108 44Z" fill="#FFFFFF" stroke="#D95D6F" strokeWidth="1.4" strokeLinejoin="round" />

          {/* Hand resting near keyboard */}
          <circle cx="88" cy="103" r="6" fill="#FFE1C8" />
        </g>

        {/* Sleek White Laptop in Foreground */}
        <g className="cartoon-anim-book">
          <path
            d="M18 71C17.5 68.5 19.4 66 22 66H76C78.4 66 80.5 68 81 70.5L88 107H26L18 71Z"
            fill={`url(#ohs-lap-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
          <circle cx="52" cy="87" r="4.5" fill="#80CBC4" fillOpacity="0.55" />
          <rect x="24" y="106" width="84" height="6" rx="3" fill="#E8F9F1" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon laptop showing 3 verified checkmarks + graduation cap + books
 * for the GTST+ Main Exam Portal card.
 */
export const GtstExamPortalLaptopIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[104px] h-[76px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 124 88" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`epl-frame-${uid}`} x1="20" y1="22" x2="90" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`epl-cap-${uid}`} x1="48" y1="4" x2="108" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>

        {/* Laptop Body */}
        <g className="cartoon-anim-book">
          <rect x="20" y="24" width="68" height="44" rx="7.5" fill={`url(#epl-frame-${uid})`} />
          <rect x="25" y="29" width="58" height="34" rx="4.5" fill="#FFFFFF" />

          {/* 3 Verified Checkmark Rows */}
          {[0, 1, 2].map((idx) => (
            <g key={idx} transform={`translate(30, ${33.5 + idx * 9.5})`}>
              <circle cx="4" cy="4" r="4" fill="#22C55E" />
              <path d="M2.2 4L3.4 5.2L5.9 2.7" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="11.5" y="2.4" width={idx === 1 ? 26 : 32} height="3" rx="1.5" fill="#80CBC4" />
            </g>
          ))}

          {/* Keyboard Base */}
          <path d="M8 69H98L90 79H16L8 69Z" fill="#26A69A" />
          <rect x="22" y="72" width="62" height="2.4" rx="1.2" fill="#E8F9F1" />
        </g>

        {/* Graduation Cap on Top Right */}
        <g className="cartoon-anim-cap">
          <path d="M62 20V28C62 31 69 33.5 77 33.5C85 33.5 92 31 92 28V20" fill="#004D40" />
          <polygon points="77,6 108,17 77,27 46,17" fill={`url(#epl-cap-${uid})`} stroke="#B7DFD1" strokeWidth="1.1" />
          <path d="M77 16C92 17.5 101 21 103 33" stroke="#F59E0B" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="103" cy="34.5" r="2.6" fill="#FBBF24" />
        </g>

        {/* Stacked Books on Bottom Right */}
        <g className="cartoon-anim-book">
          <rect x="74" y="67" width="44" height="11" rx="3.5" fill="#3B82F6" />
          <rect x="79" y="70" width="34" height="5" rx="1.5" fill="#EDF8F6" />
          <rect x="77" y="57" width="40" height="10.5" rx="3.2" fill="#F59E0B" />
          <rect x="82" y="60" width="30" height="4.8" rx="1.5" fill="#FFFBEB" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Exam Rules clipboard with green verified shield for Proctoring Policies card.
 */
export const GtstExamRulesClipboardIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[88px] h-[74px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 110 88" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`erc-b-${uid}`} x1="24" y1="10" x2="80" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`erc-sh-${uid}`} x1="66" y1="42" x2="98" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
        </defs>

        {/* Rays */}
        <g className="cartoon-anim-sparkle" strokeLinecap="round">
          <path d="M16 40L7 34" stroke="#FBBF24" strokeWidth="2.4" />
          <path d="M14 50L5 50" stroke="#F59E0B" strokeWidth="2.2" />
          <path d="M17 60L9 65" stroke="#FBBF24" strokeWidth="2.1" />
        </g>

        {/* Clipboard */}
        <g transform="rotate(6 54 44)" className="cartoon-anim-book">
          <rect x="24" y="11" width="56" height="66" rx="10" fill={`url(#erc-b-${uid})`} />
          <rect x="29.5" y="17" width="45" height="54" rx="6" fill="#FFFFFF" />
          <rect x="41" y="6" width="22" height="9" rx="4.5" fill="#00796B" stroke="#CBE8DC" strokeWidth="1.5" />
          <circle cx="52" cy="10.5" r="2" fill="#FFFFFF" />

          <text
            x="52"
            y="29"
            textAnchor="middle"
            fill="#004D40"
            fontSize="7.5"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            Exam Rules
          </text>

          {[0, 1, 2].map((row) => (
            <g key={row} transform={`translate(34, ${35 + row * 10.5})`}>
              <rect width="8" height="8" rx="2.4" fill="#00796B" />
              <path d="M1.8 4L3.3 5.5L6.2 2.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="11" y="2.4" width={row === 2 ? 15 : 22} height="3" rx="1.5" fill="#80CBC4" />
            </g>
          ))}
        </g>

        {/* Security Shield */}
        <g className="gtst-soft-pulse">
          <path
            d="M84 42L100 48.5V60.5C100 70.2 93.2 77.6 84 80.5C74.8 77.6 68 70.2 68 60.5V48.5L84 42Z"
            fill={`url(#erc-sh-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <path
            d="M77.5 60.8L81.8 65.2L90.8 55.8"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
};
