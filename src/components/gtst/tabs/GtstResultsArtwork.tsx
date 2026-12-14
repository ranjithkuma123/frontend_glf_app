import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * Hero left 2D animated illustration: Celebratory Trophy resting on
 * stacked books with laurel leaves and sparkle accents.
 */
export const GtstResultsHeroTrophyIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[76px] h-[64px]' }) => {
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
      <svg
        viewBox="0 0 116 96"
        fill="none"
        className="w-full h-full overflow-visible drop-shadow-[0_10px_18px_rgba(0,77,64,0.34)]"
      >
        <defs>
          <linearGradient id={`rt-cup-${uid}`} x1="36" y1="10" x2="80" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE97A" />
            <stop offset="52%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`rt-book1-${uid}`} x1="18" y1="62" x2="98" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`rt-book2-${uid}`} x1="14" y1="74" x2="102" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>

        {/* Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M16 20 L18 14 L20 20 L26 22 L20 24 L18 30 L16 24 L10 22 Z" fill="#FDE047" />
          <circle cx="98" cy="18" r="2.8" fill="#FFFFFF" opacity="0.9" />
          <circle cx="28" cy="40" r="2.2" fill="#FDE047" opacity="0.85" />
        </g>

        {/* Stacked books pedestal */}
        <g className="cartoon-anim-book">
          <ellipse cx="58" cy="89" rx="40" ry="5" fill="#0B5B50" opacity="0.3" />
          {/* Bottom book */}
          <rect x="18" y="74" width="80" height="12" rx="4" fill={`url(#rt-book2-${uid})`} />
          <rect x="24" y="77" width="68" height="6" rx="2" fill="#E8F9F1" />
          {/* Top book */}
          <rect x="22" y="63" width="72" height="11" rx="4" fill={`url(#rt-book1-${uid})`} />
          <rect x="28" y="66" width="60" height="5" rx="2" fill="#FFFFFF" />
        </g>

        {/* Laurel sprigs */}
        <g opacity="0.95">
          <path d="M29 61 C19 52 17 40 22 28" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="20" cy="49" rx="4.5" ry="2.2" transform="rotate(-25 20 49)" fill="#FDE047" />
          <ellipse cx="18" cy="39" rx="4.5" ry="2.2" transform="rotate(-10 18 39)" fill="#FDE047" />
          <ellipse cx="22" cy="30" rx="4.2" ry="2" transform="rotate(15 22 30)" fill="#FDE047" />

          <path d="M87 61 C97 52 99 40 94 28" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="96" cy="49" rx="4.5" ry="2.2" transform="rotate(25 96 49)" fill="#FDE047" />
          <ellipse cx="98" cy="39" rx="4.5" ry="2.2" transform="rotate(10 98 39)" fill="#FDE047" />
          <ellipse cx="94" cy="30" rx="4.2" ry="2" transform="rotate(-15 94 30)" fill="#FDE047" />
        </g>

        {/* Golden Trophy */}
        <g className="cartoon-anim-cap">
          {/* Handles */}
          <path
            d="M38 19 H29 C26 19 25 22 26 26 C27.5 32 32 36 39 37"
            stroke="#FBBF24"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M78 19 H87 C90 19 91 22 90 26 C88.5 32 84 36 77 37"
            stroke="#FBBF24"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Cup body */}
          <path
            d="M36 13 H80 V28 C80 41 71 49 58 49 C45 49 36 41 36 28 V13 Z"
            fill={`url(#rt-cup-${uid})`}
            stroke="#FEF08A"
            strokeWidth="1.2"
          />
          {/* Stem & base */}
          <rect x="53.5" y="48" width="9" height="9" rx="2" fill="#D97706" />
          <rect x="43" y="56" width="30" height="7" rx="3" fill="#B45309" />
          <rect x="46" y="57.5" width="24" height="3" rx="1.5" fill="#FDE047" opacity="0.65" />
          {/* Star emblem */}
          <path
            d="M58 21 L60.3 26 L65.8 26.6 L61.7 30.2 L62.9 35.5 L58 32.7 L53.1 35.5 L54.3 30.2 L50.2 26.6 L55.7 26 Z"
            fill="#FFFBEB"
          />
        </g>
      </svg>
    </span>
  );
};

/**
 * Hero right 2D animated illustration: Cheerful student celebrating
 * while holding a RESULT certificate card with a green checkmark.
 */
export const GtstResultsHeroStudentIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[126px] h-[96px]' }) => {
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
      <svg viewBox="0 0 156 122" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`rs-skin-${uid}`} x1="64" y1="24" x2="108" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F5BC96" />
          </linearGradient>
          <linearGradient id={`rs-shirt-${uid}`} x1="56" y1="72" x2="118" y2="122" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#80CBC4" />
            <stop offset="100%" stopColor="#00897B" />
          </linearGradient>
          <linearGradient id={`rs-card-${uid}`} x1="94" y1="62" x2="146" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
        </defs>

        {/* Celebratory rays */}
        <g className="cartoon-anim-sparkle">
          <path d="M16 34 L28 40" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M10 47 L25 48" stroke="#FDE047" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M18 60 L29 55" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        </g>

        <g className="cartoon-anim-book">
          {/* Hair back */}
          <path
            d="M57 44 C57 22 73 12 91 14 C109 16 120 30 119 52 C119 67 113 79 108 86 H62 C57 76 55 61 57 44 Z"
            fill="#004D40"
          />
          {/* Ponytail */}
          <path
            d="M112 34 C126 30 135 42 130 58 C126 68 118 70 114 64 Z"
            fill="#004D40"
          />

          {/* Shoulders & Shirt */}
          <path
            d="M44 122 C46 95 61 81 86 81 C109 81 124 95 127 122 Z"
            fill={`url(#rs-shirt-${uid})`}
          />
          {/* Collar */}
          <path d="M74 80 L86 91 L98 80 Z" fill="#FFFFFF" />
          {/* Backpack straps */}
          <path d="M62 84 C58 97 56 109 57 122" stroke="#004D40" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M108 84 C112 97 114 109 113 122" stroke="#004D40" strokeWidth="5.5" strokeLinecap="round" />

          {/* Raised celebrating left arm + fist */}
          <path
            d="M56 96 C41 88 34 73 36 53"
            stroke={`url(#rs-skin-${uid})`}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <circle cx="37" cy="48" r="8.5" fill={`url(#rs-skin-${uid})`} />

          {/* Neck */}
          <rect x="80" y="68" width="12" height="14" rx="5" fill="#F2B48C" />

          {/* Face */}
          <ellipse cx="86" cy="48" rx="22" ry="23" fill={`url(#rs-skin-${uid})`} />
          {/* Hair bangs */}
          <path
            d="M64 44 C66 26 78 18 93 20 C104 21 110 30 110 42 C101 35 93 31 85 33 C77 35 71 40 64 44 Z"
            fill="#004D40"
          />
          {/* Eyes & eyebrows */}
          <circle cx="77" cy="47" r="2.7" fill="#172B27" />
          <circle cx="95" cy="47" r="2.7" fill="#172B27" />
          <circle cx="78" cy="46" r="0.9" fill="#FFFFFF" />
          <circle cx="96" cy="46" r="0.9" fill="#FFFFFF" />
          <path d="M73 41 Q77 38 81 40" stroke="#004D40" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M91 40 Q95 38 99 41" stroke="#004D40" strokeWidth="1.8" strokeLinecap="round" />
          {/* Rosy cheeks */}
          <ellipse cx="72" cy="53" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="100" cy="53" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          {/* Joyful open smile */}
          <path d="M79 56 Q86 64 93 56 Z" fill="#C93B6B" />
          <path d="M81 56 H91" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />

          {/* RESULT Certificate Card held on right */}
          <g transform="rotate(8 119 92)">
            <rect
              x="93"
              y="62"
              width="50"
              height="58"
              rx="8"
              fill={`url(#rs-card-${uid})`}
              stroke="#B7DFD1"
              strokeWidth="1.5"
            />
            <text
              x="118"
              y="77"
              textAnchor="middle"
              fill="#004D40"
              fontSize="9.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              RESULT
            </text>
            <circle cx="118" cy="96" r="11" fill="#22C55E" />
            <path
              d="M113 96.5 L116.5 100 L124 92.2"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Hand holding card */}
          <ellipse cx="141" cy="100" rx="6.5" ry="5.5" fill={`url(#rs-skin-${uid})`} />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Clipboard with Gold Award Ribbon for the Official Scorecard header card.
 */
export const GtstResultsClipboardMedalIcon: React.FC<{
  className?: string;
}> = ({ className = 'w-12 h-12' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 rounded-[16px] bg-[#E8F9F1] border border-[#D6ECE3] p-1.5 ${className}`}
    >
      <svg viewBox="0 0 56 56" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`rcm-board-${uid}`} x1="10" y1="8" x2="44" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#19A996" />
          </linearGradient>
        </defs>
        <rect x="10" y="9" width="32" height="40" rx="6" fill={`url(#rcm-board-${uid})`} />
        <rect x="14" y="14" width="24" height="30" rx="3" fill="#FFFFFF" />
        <rect x="20" y="6" width="12" height="6" rx="3" fill="#80CBC4" stroke="#19A996" strokeWidth="1.3" />
        <rect x="18" y="20" width="16" height="3" rx="1.5" fill="#80CBC4" />
        <rect x="18" y="26.5" width="13" height="3" rx="1.5" fill="#B7DFD1" />
        <rect x="18" y="33" width="10" height="3" rx="1.5" fill="#B7DFD1" />
        {/* Award ribbon medal */}
        <path d="M36 41 L34 51 L39 48.5 L44 51 L42 41" fill="#EF4444" />
        <circle cx="39" cy="38" r="7.5" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.4" />
        <path
          d="M39 33.8 L40.3 36.6 L43.4 37 L41.1 39.1 L41.7 42.1 L39 40.6 L36.3 42.1 L36.9 39.1 L34.6 37 L37.7 36.6 Z"
          fill="#FFFBEB"
        />
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Aadhaar Fingerprint Verification card icon.
 */
export const GtstResultsAadhaarFingerprintIcon: React.FC<{
  className?: string;
}> = ({ className = 'w-12 h-12' }) => {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 rounded-[16px] bg-[#F2FBF7] border border-[#D6ECE3] p-1.5 ${className}`}
    >
      <svg viewBox="0 0 56 56" fill="none" className="w-full h-full overflow-visible">
        <rect x="6" y="11" width="40" height="32" rx="6" fill="#FFFFFF" stroke="#B7DFD1" strokeWidth="1.6" />
        {/* Top tricolor-inspired accent stripe */}
        <rect x="11" y="16" width="16" height="3" rx="1.5" fill="#F97316" />
        <rect x="29" y="16" width="12" height="3" rx="1.5" fill="#22C55E" />
        {/* Fingerprint arcs */}
        <path d="M18 35 C18 28 22 24 27 24 C32 24 35 28 35 34" stroke="#EF4444" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M21 36 C21 30.5 23.5 27.5 27 27.5 C30.5 27.5 32 30.5 32 35" stroke="#EA580C" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M24.5 36.5 C24.5 33 25.5 31 27 31 C28.5 31 29.2 33 29.2 35.5" stroke="#DC2626" strokeWidth="2.1" strokeLinecap="round" />
        {/* Verified green badge */}
        <circle cx="43" cy="40" r="8.5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
        <path
          d="M39.3 40.3 L41.8 42.8 L46.8 37.6"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

/**
 * Bottom Results Footer Illustration: Soft lavender waves with a graduation cap
 * on stacked books beside a RESULT scorecard checklist with verified badge.
 */
export const GtstResultsFooterIllustration: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <div
      aria-hidden="true"
      className="relative -mx-4 mt-1 overflow-hidden pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 420 132"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-[126px] sm:h-[138px] block"
        fill="none"
      >
        <defs>
          <linearGradient id={`rf-wave1-${uid}`} x1="0" y1="30" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CBE8DC" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#B7DFD1" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#CBE8DC" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`rf-wave2-${uid}`} x1="0" y1="60" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A7D9C9" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.82" />
          </linearGradient>
        </defs>
        <path
          d="M0 78 C75 40 160 100 245 72 C325 46 375 56 420 74 L420 132 L0 132 Z"
          fill={`url(#rf-wave1-${uid})`}
        />
        <path
          d="M0 98 C105 68 205 122 315 88 C365 72 396 76 420 86 L420 132 L0 132 Z"
          fill={`url(#rf-wave2-${uid})`}
        />
      </svg>

      {/* Center Graduation Cap + Books + RESULT Checklist Card */}
      <span
        ref={containerRef}
        data-anim-playing={isPlaying ? 'true' : 'false'}
        className={`absolute left-1/2 bottom-1 -translate-x-1/2 w-[230px] h-[116px] flex items-end justify-center ${
          isPlaying ? '' : 'cartoon-paused'
        }`}
      >
        <svg viewBox="0 0 230 118" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`rf-cap-${uid}`} x1="48" y1="16" x2="112" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#269183" />
              <stop offset="100%" stopColor="#14524A" />
            </linearGradient>
            <linearGradient id={`rf-board-${uid}`} x1="112" y1="22" x2="184" y2="108" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26A69A" />
              <stop offset="100%" stopColor="#19A895" />
            </linearGradient>
          </defs>

          {/* Soft floor shadow */}
          <ellipse cx="116" cy="108" rx="82" ry="7.5" fill="#00796B" opacity="0.2" />

          {/* Botanical accent leaves */}
          <path d="M52 100 C36 92 29 79 34 65 C45 72 52 84 55 98 Z" fill="#34D399" />
          <path d="M48 102 C30 98 22 90 24 78 C36 82 44 90 49 100 Z" fill="#10B981" />
          <path d="M180 100 C196 92 203 79 198 65 C187 72 180 84 177 98 Z" fill="#34D399" />

          {/* Sparkles */}
          <g className="cartoon-anim-sparkle">
            <path d="M168 18 L173 8" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M177 25 L186 19" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
            <path d="M180 34 L189 32" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" />
          </g>

          {/* Stacked Books */}
          <g className="cartoon-anim-book">
            {/* Yellow bottom book */}
            <rect x="44" y="84" width="76" height="17" rx="5" fill="#F59E0B" />
            <rect x="52" y="88.5" width="60" height="8" rx="2.5" fill="#FFFBEB" />
            {/* Purple middle book */}
            <rect x="49" y="67" width="70" height="17" rx="5" fill="#00796B" />
            <rect x="57" y="71.5" width="54" height="8" rx="2.5" fill="#E8F9F1" />
            {/* Lavender top book */}
            <rect x="54" y="52" width="62" height="15" rx="4.5" fill="#26A69A" />
            <rect x="61" y="56" width="48" height="7" rx="2" fill="#FFFFFF" />
          </g>

          {/* Graduation Cap */}
          <g className="cartoon-anim-cap">
            <path d="M62 40 V50 C62 54 71 57 83 57 C95 57 104 54 104 50 V40" fill="#004D40" />
            <polygon points="83,19 118,33 83,46 48,33" fill={`url(#rf-cap-${uid})`} stroke="#80CBC4" strokeWidth="1.2" />
            <path d="M83 32 C98 34 106 39 109 52" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="109" cy="54" r="3" fill="#F59E0B" />
          </g>

          {/* RESULT Scorecard Clipboard */}
          <g className="cartoon-anim-book" transform="rotate(7 148 66)">
            <rect x="115" y="25" width="66" height="82" rx="11" fill={`url(#rf-board-${uid})`} />
            <rect x="121" y="33" width="54" height="68" rx="7" fill="#FFFFFF" />
            <text
              x="148"
              y="49"
              textAnchor="middle"
              fill="#004D40"
              fontSize="11.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              RESULT
            </text>
            {/* Checklist items */}
            <rect x="127" y="57" width="12" height="12" rx="3.5" fill="#22C55E" />
            <path d="M130 63.3 L132.3 65.5 L136.5 60.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="144" y="60.5" width="24" height="5" rx="2.5" fill="#B7DFD1" />

            <rect x="127" y="75" width="12" height="12" rx="3.5" fill="#22C55E" />
            <path d="M130 81.3 L132.3 83.5 L136.5 78.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="144" y="78.5" width="20" height="5" rx="2.5" fill="#B7DFD1" />

            {/* Big green verified emblem */}
            <circle cx="169" cy="91" r="14" fill="#22C55E" stroke="#DCFCE7" strokeWidth="3.5" />
            <path
              d="M163 91.5 L167.2 95.5 L175.2 87"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </span>
    </div>
  );
};
