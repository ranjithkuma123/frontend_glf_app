import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

/**
 * Hero right 2D animated scene: Indian female teacher in purple-gold saree
 * standing beside a chalkboard with diagrams, books, plant & globe.
 */
export const TeachersHeroSceneIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[176px] h-[132px]' }) => {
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
      <svg viewBox="0 0 218 156" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`th-skin-${uid}`} x1="100" y1="16" x2="148" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F3B892" />
          </linearGradient>
          <linearGradient id={`th-saree-${uid}`} x1="88" y1="74" x2="164" y2="154" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="55%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>

        {/* Classroom Chalkboard with wooden frame */}
        <rect x="20" y="20" width="186" height="106" rx="10" fill="#B45309" />
        <rect x="26" y="26" width="174" height="94" rx="6" fill="#233738" />
        {/* Chalk diagrams on board */}
        <g opacity="0.72" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 58 L54 44 L66 54 L80 40" />
          <line x1="38" y1="66" x2="84" y2="66" />
          <circle cx="176" cy="52" r="9" />
          <path d="M172 64 H180 M176 38 V34 M188 46 L192 44 M164 46 L160 44" />
        </g>

        {/* Potted plant & stacked books on left */}
        <g className="cartoon-anim-book">
          <path d="M22 106 C10 92 10 78 18 68 C28 76 32 90 30 106 Z" fill="#22C55E" />
          <path d="M30 106 C38 92 42 80 36 68 C26 78 24 92 26 106 Z" fill="#16A34A" />
          <rect x="22" y="136" width="54" height="13" rx="4" fill="#00695C" />
          <rect x="28" y="139.5" width="42" height="6" rx="2" fill="#FFFFFF" />
          <rect x="25" y="124" width="48" height="12" rx="4" fill="#F97316" />
          <rect x="31" y="127" width="36" height="6" rx="2" fill="#FFFBEB" />
          <rect x="28" y="113" width="42" height="11" rx="3.5" fill="#FF6B6B" />
        </g>

        {/* Mini Globe on right */}
        <g>
          <circle cx="192" cy="118" r="16" fill="#38BDF8" />
          <path d="M184 110 C190 108 198 112 200 120 C194 126 186 126 182 118 Z" fill="#22C55E" />
          <path d="M180 135 H204" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M192 134 V142 H182 H202" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Indian Female Teacher Character */}
        <g className="cartoon-anim-book">
          {/* Hair back */}
          <ellipse cx="128" cy="40" rx="24" ry="26" fill="#172B27" />
          {/* Saree shoulders & drape */}
          <path d="M84 156 C86 104 102 82 128 82 C154 82 170 104 174 156 Z" fill={`url(#th-saree-${uid})`} />
          {/* Golden saree border & pallu */}
          <path d="M100 84 L154 156" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
          <path d="M106 83 L160 154" stroke="#FEF08A" strokeWidth="1.6" strokeLinecap="round" />
          {/* ID Lanyard */}
          <path d="M116 82 L114 114" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="108" y="114" width="12" height="16" rx="2.5" fill="#FFFFFF" stroke="#80CBC4" strokeWidth="1.2" />

          {/* Neck */}
          <rect x="122" y="66" width="12" height="16" rx="5" fill="#EEB089" />
          {/* Face */}
          <ellipse cx="128" cy="46" rx="20" ry="23" fill={`url(#th-skin-${uid})`} />
          {/* Hair bangs */}
          <path d="M108 42 C110 22 126 15 142 21 C148 25 149 34 148 41 C138 32 124 30 108 42 Z" fill="#172B27" />
          {/* Bindi, eyes, rosy cheeks & warm smile */}
          <circle cx="128" cy="39" r="1.7" fill="#DC2626" />
          <circle cx="120" cy="46" r="2.5" fill="#172B27" />
          <circle cx="136" cy="46" r="2.5" fill="#172B27" />
          <circle cx="121" cy="45" r="0.8" fill="#FFFFFF" />
          <circle cx="137" cy="45" r="0.8" fill="#FFFFFF" />
          <ellipse cx="115" cy="52" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="141" cy="52" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.65" />
          <path d="M122 57 Q128 62 134 57" stroke="#B91C68" strokeWidth="2" strokeLinecap="round" />
          {/* Gold earrings */}
          <circle cx="107" cy="52" r="2.8" fill="#FBBF24" />
          <circle cx="149" cy="52" r="2.8" fill="#FBBF24" />

          {/* Raised right arm pointing with chalk/pointer */}
          <path d="M94 114 C80 104 72 90 66 72" stroke={`url(#th-skin-${uid})`} strokeWidth="11" strokeLinecap="round" />
          <line x1="65" y1="70" x2="48" y2="50" stroke="#F87171" strokeWidth="2.6" strokeLinecap="round" />

          {/* Brown textbook held on right */}
          <rect x="118" y="102" width="38" height="46" rx="5" fill="#92400E" stroke="#FDE68A" strokeWidth="1.2" />
          <path d="M162 114 C162 126 154 134 140 134" stroke={`url(#th-skin-${uid})`} strokeWidth="10" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Stacked pink/lavender books with graduation cap for About the Program.
 */
export const TeachersAboutBooksCapIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[86px] h-[68px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();
  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 112 86" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          <path d="M20 74 C6 66 5 54 13 46 C23 52 27 62 27 74 Z" fill="#34D399" />
          <path d="M92 74 C106 66 107 54 99 46 C89 52 85 62 85 74 Z" fill="#34D399" />
          <rect x="22" y="62" width="68" height="15" rx="4.5" fill="#FF6B6B" />
          <rect x="28" y="66" width="56" height="7" rx="2" fill="#FFF1F7" />
          <rect x="26" y="48" width="60" height="14" rx="4.5" fill="#FF8585" />
          <rect x="32" y="51.5" width="48" height="7" rx="2" fill="#FFFFFF" />
        </g>
        <g className="cartoon-anim-cap">
          <path d="M36 34 V44 C36 48 45 51 56 51 C67 51 76 48 76 44 V34" fill="#004D40" />
          <polygon points="56,12 90,26 56,39 22,26" fill="#2FB16C" stroke="#80CBC4" strokeWidth="1.2" />
          <path d="M56 25 C72 27 81 32 84 44" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="84" cy="46" r="2.8" fill="#F59E0B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Learning Area 1: Modern Pedagogy — Teacher at classroom board with students.
 */
export const TeachersAreaPedagogyIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[96px] h-[74px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();
  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 120 90" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          {/* Board */}
          <rect x="10" y="14" width="76" height="52" rx="7" fill="#D97706" />
          <rect x="14" y="18" width="68" height="44" rx="4" fill="#233738" />
          <path d="M22 44 L32 34 L42 40 L54 28" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
          <rect x="20" y="48" width="14" height="8" rx="1.5" fill="#26A69A" opacity="0.7" />
          {/* Teacher on right */}
          <circle cx="96" cy="28" r="11" fill="#FFE0C7" />
          <path d="M85 26 C87 16 105 16 107 26" fill="#172B27" />
          <path d="M80 78 C82 54 88 44 96 44 C106 44 112 54 114 78 Z" fill="#00796B" />
          <path d="M88 46 L106 76" stroke="#FBBF24" strokeWidth="3.5" />
          {/* 3 Student silhouettes */}
          <circle cx="24" cy="70" r="9" fill="#004D40" />
          <path d="M12 86 C14 76 34 76 36 86 Z" fill="#00695C" />
          <circle cx="50" cy="70" r="9" fill="#004D40" />
          <path d="M38 86 C40 76 60 76 62 86 Z" fill="#FF6B6B" />
          <circle cx="76" cy="72" r="8.5" fill="#004D40" />
          <path d="M65 86 C67 77 85 77 87 86 Z" fill="#3B82F6" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Learning Area 2: Digital Teaching Skills — Laptop with graduation cap, headphones & books.
 */
export const TeachersAreaDigitalIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[96px] h-[74px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();
  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 120 90" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          {/* Mini plant & books on left */}
          <path d="M18 52 C10 42 12 30 20 26 C26 34 26 44 24 52 Z" fill="#22C55E" />
          <rect x="8" y="64" width="30" height="10" rx="3" fill="#F97316" />
          <rect x="6" y="74" width="34" height="10" rx="3" fill="#3B82F6" />
          {/* Laptop */}
          <rect x="34" y="20" width="66" height="48" rx="7" fill="#004D40" stroke="#B7DFD1" strokeWidth="1.4" />
          <rect x="39" y="25" width="56" height="38" rx="4" fill="#E8F9F1" />
          {/* Cap icon on screen */}
          <polygon points="67,33 84,41 67,48 50,41" fill="#00695C" />
          <path d="M56 45 V52 C56 54.5 61 56 67 56 C73 56 78 54.5 78 52 V45" fill="#004D40" />
          {/* Keyboard base */}
          <path d="M26 70 H108 L102 82 H32 Z" fill="#00695C" />
          {/* Headphones */}
          <path d="M90 66 C90 52 112 52 112 66" stroke="#004D40" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="86" y="64" width="7" height="13" rx="3.5" fill="#3B82F6" />
          <rect x="109" y="64" width="7" height="13" rx="3.5" fill="#3B82F6" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Learning Area 3: Professional Development — Bullseye target, rising chart & books.
 */
export const TeachersAreaDevelopmentIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[96px] h-[74px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();
  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 120 90" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          {/* Books on left */}
          <rect x="12" y="68" width="44" height="12" rx="3.5" fill="#FF6B6B" />
          <rect x="16" y="56" width="40" height="12" rx="3.5" fill="#00695C" />
          <rect x="20" y="45" width="34" height="11" rx="3" fill="#3B82F6" />
          {/* Target */}
          <circle cx="64" cy="36" r="22" fill="#FF6B6B" />
          <circle cx="64" cy="36" r="15" fill="#FFFFFF" />
          <circle cx="64" cy="36" r="9" fill="#FF8585" />
          <circle cx="64" cy="36" r="4" fill="#00695C" />
          {/* Dart arrow */}
          <line x1="65" y1="35" x2="88" y2="14" stroke="#004D40" strokeWidth="3.2" strokeLinecap="round" />
          {/* Rising golden bars */}
          <rect x="64" y="64" width="10" height="16" rx="2.5" fill="#FBBF24" />
          <rect x="78" y="54" width="10" height="26" rx="2.5" fill="#F59E0B" />
          <rect x="92" y="42" width="10" height="38" rx="2.5" fill="#EA580C" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Learning Area 4: Leadership & Mentorship — Two educators collaborating over a laptop.
 */
export const TeachersAreaMentorshipIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[96px] h-[74px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();
  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 120 90" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          {/* Leaves */}
          <path d="M12 80 C2 70 4 56 12 48 C20 56 22 68 20 80 Z" fill="#22C55E" />
          <path d="M108 80 C118 70 116 56 108 48 C100 56 98 68 100 80 Z" fill="#22C55E" />
          {/* Mentee left */}
          <circle cx="38" cy="40" r="12" fill="#FFE0C7" />
          <path d="M26 38 C28 24 48 24 50 38" fill="#172B27" />
          <path d="M20 84 C22 60 29 52 38 52 C48 52 54 60 56 84 Z" fill="#FF6B6B" />
          {/* Senior Mentor right */}
          <circle cx="80" cy="30" r="13" fill="#FFE0C7" />
          <path d="M67 28 C69 14 91 14 93 28" fill="#172B27" />
          <path d="M60 84 C62 56 70 46 80 46 C92 46 99 56 102 84 Z" fill="#00796B" />
          <path d="M70 48 L92 82" stroke="#FBBF24" strokeWidth="3.5" />
          {/* Shared Laptop */}
          <rect x="44" y="64" width="36" height="20" rx="4" fill="#26A69A" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="62" cy="74" r="3" fill="#FFFFFF" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Grow as an Educator 2D cartoon illustration: Glowing bulb & graduation cap on stacked books.
 */
export const TeachersGrowBooksBulbIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[98px] h-[84px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();
  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 122 100" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-sparkle">
          <path d="M46 12 V4 M30 18 L24 12 M62 18 L68 12" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
        </g>
        <g className="cartoon-anim-book">
          <path d="M22 86 C8 76 6 60 15 48 C27 56 30 70 29 86 Z" fill="#22C55E" />
          <rect x="24" y="72" width="82" height="17" rx="5" fill="#F59E0B" />
          <rect x="32" y="76.5" width="66" height="8" rx="2.5" fill="#FFFBEB" />
          <rect x="28" y="55" width="74" height="17" rx="5" fill="#00695C" />
          <rect x="36" y="59.5" width="58" height="8" rx="2.5" fill="#E8F9F1" />
        </g>
        {/* Glowing bulb */}
        <g className="cartoon-anim-cap">
          <circle cx="46" cy="30" r="14" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="41" y="43" width="10" height="7" rx="2.5" fill="#64748B" />
          {/* Cap */}
          <polygon points="80,32 106,42 80,52 54,42" fill="#004D40" stroke="#80CBC4" strokeWidth="1.2" />
          <path d="M64 46 V54 C64 57 71 59 80 59 C89 59 96 57 96 54 V46" fill="#003B31" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Enrollment & Updates 2D cartoon Calendar with Megaphone icon.
 */
export const TeachersEnrollmentCalendarMegaphoneIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[62px] h-[54px]' }) => {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <svg viewBox="0 0 76 66" fill="none" className="w-full h-full overflow-visible">
        <rect x="8" y="14" width="44" height="42" rx="7" fill="#FFFFFF" stroke="#FF8585" strokeWidth="2.2" />
        <path d="M8 21 C8 17 11 14 15 14 H45 C49 14 52 17 52 21 V26 H8 V21 Z" fill="#FF6B6B" />
        <rect x="17" y="9" width="4.5" height="9" rx="2" fill="#A82626" />
        <rect x="38" y="9" width="4.5" height="9" rx="2" fill="#A82626" />
        <rect x="16" y="32" width="10" height="7" rx="2" fill="#E8F9F1" />
        <rect x="30" y="32" width="10" height="7" rx="2" fill="#E8F9F1" />
        <rect x="16" y="43" width="10" height="7" rx="2" fill="#E8F9F1" />
        {/* Megaphone */}
        <g transform="rotate(-14 52 38)">
          <path d="M38 38 L62 26 V50 L38 42 Z" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="34" y="37" width="8" height="14" rx="3" fill="#00695C" />
          <ellipse cx="62" cy="38" rx="4" ry="12" fill="#FF6B6B" />
        </g>
      </svg>
    </span>
  );
};
