import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * Animated 2D cartoon Hall Ticket badge icon for the hero banner's left medallion.
 */
export const GtstHallTicketBadgeIcon: React.FC<{ className?: string }> = ({
  className = 'h-12 w-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`rounded-[16px] bg-white/95 border border-white/80 inline-flex items-center justify-center shrink-0 shadow-[0_10px_22px_-8px_rgba(0,77,64,0.45)] ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 38 38" fill="none" className="h-7 w-7 overflow-visible">
        <defs>
          <linearGradient id={`htb-v-${uid}`} x1="7" y1="6" x2="31" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <g className="gtst-icon-breathe">
          <rect
            x="7.5"
            y="8.5"
            width="23"
            height="24"
            rx="4.5"
            fill="#F2FBF7"
            stroke={`url(#htb-v-${uid})`}
            strokeWidth="2.2"
          />
          <rect x="13.5" y="5.5" width="11" height="5" rx="2.5" fill={`url(#htb-v-${uid})`} />
          <circle cx="15.2" cy="18.2" r="2.7" fill="#00695C" />
          <path
            d="M11.6 25.2C11.6 23.1 13.2 21.8 15.2 21.8C17.2 21.8 18.8 23.1 18.8 25.2"
            stroke="#00695C"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="21" y="16.5" width="6" height="2.2" rx="1.1" fill="#00897B" />
          <rect x="21" y="21" width="5.5" height="2.2" rx="1.1" fill="#26A69A" />
          <rect x="21" y="25.5" width="4.5" height="2" rx="1" fill="#80CBC4" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Premium 2D cartoon illustration of a cheerful student holding an official
 * "HALL TICKET" admit card with subtle floating animation and golden sparkles.
 */
export const GtstHallTicketHeroStudentIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[136px] h-[94px]' }) => {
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
        viewBox="0 0 168 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`hts-skin-${uid}`} x1="94" y1="20" x2="136" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFDFC4" />
            <stop offset="100%" stopColor="#F5B895" />
          </linearGradient>
          <linearGradient id={`hts-shirt-${uid}`} x1="96" y1="68" x2="148" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2FBF7" />
            <stop offset="100%" stopColor="#80CBC4" />
          </linearGradient>
          <linearGradient id={`hts-bag-${uid}`} x1="88" y1="64" x2="152" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`hts-card-${uid}`} x1="16" y1="28" x2="78" y2="98" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <filter id={`hts-sh-${uid}`} x="-18%" y="-18%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#003B31" floodOpacity="0.32" />
          </filter>
        </defs>

        {/* Celebration sparkles & rays */}
        <g className="cartoon-anim-sparkle" strokeLinecap="round">
          <path d="M13 38L5 33" stroke="#FDE047" strokeWidth="2.3" />
          <path d="M11 49L2 49" stroke="#FBBF24" strokeWidth="2.2" />
          <path d="M14 60L7 65" stroke="#F59E0B" strokeWidth="2.2" />
          <path
            d="M84 15L85.8 19L89.8 20.8L85.8 22.6L84 26.6L82.2 22.6L78.2 20.8L82.2 19L84 15Z"
            fill="#FEF08A"
          />
          <circle cx="155" cy="24" r="2.4" fill="#CBE8DC" />
          <circle cx="24" cy="18" r="2.1" fill="#FDE68A" />
        </g>

        {/* Cheerful 2D Student Character */}
        <g className="cartoon-anim-cap">
          {/* Backpack behind shoulders */}
          <rect x="92" y="64" width="60" height="44" rx="16" fill={`url(#hts-bag-${uid})`} />

          {/* Shirt & Torso */}
          <path
            d="M95 112V84C95 73 105 66 121 66C137 66 149 73 149 85V112H95Z"
            fill={`url(#hts-shirt-${uid})`}
          />
          {/* Collar */}
          <path d="M110 67L120 79L129 67" fill="#FFFFFF" stroke="#26A69A" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Backpack Straps */}
          <path d="M103 70C101 82 100 96 102 112H110C109 96 110 82 111 70H103Z" fill="#00796B" />
          <path d="M134 70C136 82 137 96 135 112H143C144 96 143 82 141 70H134Z" fill="#00796B" />

          {/* Neck */}
          <rect x="114" y="57" width="13" height="13" rx="6" fill="#F2B48E" />

          {/* Ears */}
          <circle cx="98" cy="40" r="5.5" fill="#F5B895" />
          <circle cx="141" cy="40" r="5.5" fill="#F5B895" />

          {/* Head */}
          <rect x="99" y="18" width="41" height="44" rx="20" fill={`url(#hts-skin-${uid})`} />

          {/* Hair */}
          <path
            d="M97 34C96 19 106 8 122 9C135 10 144 18 144 33C140 27 134 23 125 23C115 23 105 26 97 34Z"
            fill="#004D40"
          />
          <path
            d="M110 12C116 7 129 7 136 14C130 14 120 15 110 12Z"
            fill="#1B4D46"
          />

          {/* Eyes, Eyebrows & Warm Smile */}
          <path d="M107 32C109.5 30 112.5 30 114.5 31.8" stroke="#004D40" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M124 31.8C126.5 30 129.5 30 132 32" stroke="#004D40" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="111.5" cy="38.5" rx="2.6" ry="3.2" fill="#172B27" />
          <ellipse cx="127.5" cy="38.5" rx="2.6" ry="3.2" fill="#172B27" />
          <circle cx="112.4" cy="37.4" r="0.95" fill="#FFFFFF" />
          <circle cx="128.4" cy="37.4" r="0.95" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="105.5" cy="44.5" rx="3.4" ry="2" fill="#FB7185" fillOpacity="0.35" />
          <ellipse cx="133.5" cy="44.5" rx="3.4" ry="2" fill="#FB7185" fillOpacity="0.35" />
          {/* Smile */}
          <path d="M113 46.5C116 51.5 123 51.5 126 46.5Z" fill="#FFFFFF" stroke="#D95D6F" strokeWidth="1.4" strokeLinejoin="round" />

          {/* Right Arm holding card + Left pointing hand */}
          <path d="M101 89C92 92 84 89 79 82" stroke="#F5B895" strokeWidth="9" strokeLinecap="round" />
          <path d="M136 94C125 99 112 96 104 86" stroke="#F5B895" strokeWidth="9" strokeLinecap="round" />
        </g>

        {/* Official Hall Ticket Card held forward */}
        <g className="cartoon-anim-book" filter={`url(#hts-sh-${uid})`} transform="rotate(-4 52 65)">
          <rect x="20" y="31" width="62" height="68" rx="9" fill={`url(#hts-card-${uid})`} stroke="#FFFFFF" strokeWidth="1.6" />
          {/* Header Accent Bar */}
          <path d="M20 39C20 34.6 23.6 31 28 31H74C78.4 31 82 34.6 82 39V42H20V39Z" fill="#00695C" />
          <circle cx="51" cy="36.5" r="2.2" fill="#FDE047" />

          {/* HALL TICKET label */}
          <text
            x="51"
            y="53"
            textAnchor="middle"
            fill="#172B27"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="0.3"
          >
            HALL
          </text>
          <text
            x="51"
            y="62.5"
            textAnchor="middle"
            fill="#004D40"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="0.3"
          >
            TICKET
          </text>

          {/* Mini Student Photo Box */}
          <rect x="57" y="68" width="17" height="19" rx="4" fill="#E8F9F1" stroke="#80CBC4" strokeWidth="1" />
          <circle cx="65.5" cy="74.5" r="3.2" fill="#00695C" />
          <path d="M60.5 84.5C60.5 81.4 62.7 79.5 65.5 79.5C68.3 79.5 70.5 81.4 70.5 84.5" fill="#00695C" />

          {/* Details lines */}
          <rect x="27" y="70" width="24" height="3" rx="1.5" fill="#26A69A" />
          <rect x="27" y="76.5" width="20" height="2.8" rx="1.4" fill="#80CBC4" />
          <rect x="27" y="83" width="23" height="2.8" rx="1.4" fill="#B7DFD1" />
          <rect x="27" y="90.5" width="47" height="2.8" rx="1.4" fill="#CBE8DC" />

          {/* Holding thumb */}
          <circle cx="21" cy="70" r="5" fill="#FFDFC4" stroke="#EAB391" strokeWidth="1" />
          <circle cx="81" cy="70" r="5" fill="#FFDFC4" stroke="#EAB391" strokeWidth="1" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D tilted Hall Ticket / Roll Number medallion icon.
 */
export const GtstHallTicketRollIcon: React.FC<{ className?: string }> = ({
  className = 'h-9 w-9',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`rounded-full bg-[#E8F9F1] border border-[#E8F9F1] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-6px_rgba(0,105,92,0.28)] ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5 overflow-visible">
        <defs>
          <linearGradient id={`htr-v-${uid}`} x1="4" y1="6" x2="24" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <g className="gtst-ticket-nudge" transform="rotate(-24 14 14)">
          <path
            d="M4.5 9.5C4.5 8.4 5.4 7.5 6.5 7.5H21.5C22.6 7.5 23.5 8.4 23.5 9.5V12C22.3 12 21.3 12.9 21.3 14C21.3 15.1 22.3 16 23.5 16V18.5C23.5 19.6 22.6 20.5 21.5 20.5H6.5C5.4 20.5 4.5 19.6 4.5 18.5V16C5.7 16 6.7 15.1 6.7 14C6.7 12.9 5.7 12 4.5 12V9.5Z"
            fill="#FFFFFF"
            stroke={`url(#htr-v-${uid})`}
            strokeWidth="2"
          />
          <line x1="11.5" y1="8.8" x2="11.5" y2="19.2" stroke="#00897B" strokeWidth="1.5" strokeDasharray="2 2" />
          <rect x="14.2" y="11.5" width="4.8" height="1.8" rx="0.9" fill="#00695C" />
          <rect x="14.2" y="14.8" width="3.6" height="1.8" rx="0.9" fill="#26A69A" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D laptop / online exam portal medallion icon.
 */
export const GtstOnlineModeIcon: React.FC<{ className?: string }> = ({
  className = 'h-9 w-9',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`rounded-2xl bg-[#F2FBF7] border border-[#B7DFD1] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-6px_rgba(0,105,92,0.28)] ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5 overflow-visible">
        <defs>
          <linearGradient id={`om-v-${uid}`} x1="5" y1="6" x2="23" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
        </defs>
        <g className="gtst-icon-breathe">
          <rect
            x="6"
            y="7"
            width="16"
            height="11"
            rx="2.4"
            fill="#FFFFFF"
            stroke={`url(#om-v-${uid})`}
            strokeWidth="2"
          />
          <rect x="8.8" y="9.8" width="10.4" height="5.4" rx="1" fill="#E8F9F1" />
          <path d="M3.8 20.5H24.2" stroke={`url(#om-v-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Subtle decorative lower educational illustration sitting on soft lavender waves
 * above the bottom navigation: graduation cap, stacked books, GTST+ Hall Ticket clipboard,
 * and botanical leaves. Strictly pointer-events-none so it never blocks touch/scrolling.
 */
export const GtstHallTicketFooterIllustration: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none block w-full -mb-4 pt-2 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 420 156"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block overflow-visible"
      >
        <defs>
          <linearGradient id={`htf-w1-${uid}`} x1="0" y1="36" x2="420" y2="156" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2FBF7" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={`htf-w2-${uid}`} x1="0" y1="88" x2="420" y2="156" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B7DFD1" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#E8F9F1" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`htf-board-${uid}`} x1="274" y1="22" x2="378" y2="138" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`htf-cap-${uid}`} x1="184" y1="74" x2="262" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`htf-leaf-${uid}`} x1="362" y1="74" x2="404" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>

        {/* Soft layered lavender waves */}
        <path
          d="M0 54C78 16 142 104 240 62C312 31 372 20 420 34V156H0V54Z"
          fill={`url(#htf-w1-${uid})`}
        />
        <path
          d="M0 108C74 78 148 128 242 108C324 91 376 86 420 100V156H0V108Z"
          fill={`url(#htf-w2-${uid})`}
        />

        {/* Sparkle accents */}
        <g className="cartoon-anim-sparkle" strokeLinecap="round">
          <path d="M250 58L240 53" stroke="#FBBF24" strokeWidth="2.4" />
          <path d="M248 67L238 69" stroke="#F59E0B" strokeWidth="2.2" />
          <path d="M376 28L382 18" stroke="#FBBF24" strokeWidth="2.4" />
          <path d="M385 33L394 26" stroke="#F59E0B" strokeWidth="2.2" />
          <path d="M389 43L399 42" stroke="#FBBF24" strokeWidth="2" />
        </g>

        {/* Left decorative botanical leaves */}
        <g className="cartoon-anim-leaf-left">
          <path d="M188 128C174 120 166 105 170 93C182 97 190 110 188 128Z" fill={`url(#htf-leaf-${uid})`} />
          <path d="M186 129C172 128 160 120 158 110C169 109 180 117 186 129Z" fill="#10B981" fillOpacity="0.85" />
        </g>

        {/* Right decorative botanical leaves */}
        <g className="cartoon-anim-leaf-right">
          <path d="M366 128C384 114 398 94 396 74C380 80 368 100 366 128Z" fill={`url(#htf-leaf-${uid})`} />
          <path d="M368 128C385 124 398 113 402 100C388 101 375 111 368 128Z" fill="#0F766E" fillOpacity="0.72" />
        </g>

        {/* Stacked colourful books + Graduation Cap */}
        <g className="cartoon-anim-book">
          {/* Bottom Violet Book */}
          <rect x="180" y="114" width="96" height="16" rx="5" fill="#00796B" />
          <rect x="187" y="118" width="82" height="8" rx="2.5" fill="#F2FBF7" fillOpacity="0.94" />
          <rect x="180" y="114" width="11" height="16" rx="4" fill="#004D40" />

          {/* Top Golden Book */}
          <rect x="186" y="100" width="88" height="15" rx="4.5" fill="#F59E0B" />
          <rect x="193" y="103.5" width="74" height="7.5" rx="2.2" fill="#FFFBEB" fillOpacity="0.95" />
          <rect x="186" y="100" width="10" height="15" rx="3.5" fill="#D97706" />

          {/* Graduation Cap */}
          <g className="cartoon-anim-cap">
            <path d="M206 89V100C206 104 216 107 228 107C240 107 250 104 250 100V89" fill="#004D40" />
            <polygon
              points="228,70 268,84 228,97 188,84"
              fill={`url(#htf-cap-${uid})`}
              stroke="#26A69A"
              strokeWidth="1.2"
            />
            <circle cx="228" cy="83" r="2.8" fill="#FBBF24" />
            <path d="M228 83C211 85 198 89 196 102" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="193.5" y="101" width="5" height="9" rx="2.5" fill="#F59E0B" />
          </g>
        </g>

        {/* GTST+ Hall Ticket Clipboard */}
        <g transform="rotate(6 322 82)" className="cartoon-anim-book">
          <rect x="272" y="25" width="100" height="112" rx="14" fill={`url(#htf-board-${uid})`} />
          <rect x="280" y="34" width="84" height="95" rx="9" fill="#FFFFFF" />
          {/* Top Clip */}
          <rect x="303" y="17" width="38" height="14" rx="7" fill="#00796B" stroke="#CBE8DC" strokeWidth="2" />
          <circle cx="322" cy="24" r="2.8" fill="#FFFFFF" />

          <text
            x="322"
            y="55"
            textAnchor="middle"
            fill="#172B27"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            GTST+
          </text>
          <text
            x="322"
            y="69"
            textAnchor="middle"
            fill="#004D40"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            Hall Ticket
          </text>

          {/* Checklist Row 1 */}
          <rect x="291" y="80" width="14" height="14" rx="4" fill="#00796B" />
          <path d="M294.5 87L297 89.5L301.5 84.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="311" y="83" width="42" height="3.5" rx="1.75" fill="#80CBC4" />
          <rect x="311" y="89.5" width="30" height="3" rx="1.5" fill="#CBE8DC" />

          {/* Checklist Row 2 */}
          <rect x="291" y="101" width="14" height="14" rx="4" fill="#00796B" />
          <path d="M294.5 108L297 110.5L301.5 105.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="311" y="104" width="39" height="3.5" rx="1.75" fill="#80CBC4" />
          <rect x="311" y="110.5" width="27" height="3" rx="1.5" fill="#CBE8DC" />
        </g>
      </svg>
    </span>
  );
};
