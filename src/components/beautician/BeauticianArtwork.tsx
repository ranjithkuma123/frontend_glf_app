import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

/**
 * Hero left-corner 2D cartoon makeup brush cup & beauty bottle.
 */
export const BeauticianHeroBrushCupIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[54px] h-[52px]' }) => {
  const uid = useId().replace(/:/g, '');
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
      <svg viewBox="0 0 64 62" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`bhc-cup-${uid}`} x1="12" y1="32" x2="40" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B3A7A" />
            <stop offset="100%" stopColor="#172B27" />
          </linearGradient>
        </defs>
        <g className="cartoon-anim-book">
          {/* Brushes sticking out */}
          <line x1="18" y1="36" x2="12" y2="14" stroke="#E5A27C" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="11" cy="11" rx="5.5" ry="4" transform="rotate(-18 11 11)" fill="#6D3B2A" />

          <line x1="25" y1="35" x2="25" y2="10" stroke="#FF8585" strokeWidth="3.6" strokeLinecap="round" />
          <ellipse cx="25" cy="8" rx="6.5" ry="5" fill="#7C3F2C" />

          <line x1="32" y1="36" x2="38" y2="15" stroke="#4DB6AC" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="39" cy="12" rx="4.5" ry="3.8" transform="rotate(18 39 12)" fill="#5C2D1E" />

          {/* Cup */}
          <path d="M12 34 H38 L35 58 H15 L12 34 Z" fill={`url(#bhc-cup-${uid})`} stroke="#FFB3B3" strokeWidth="1.2" />
          {/* Gold serum bottle */}
          <rect x="41" y="37" width="14" height="21" rx="4" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.2" />
          <rect x="44.5" y="31" width="7" height="6" rx="1.8" fill="#004D40" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Hero right 2D animated scene: Indian female beautician applying makeup
 * to a smiling client beside a lit Hollywood vanity mirror & cosmetic bottles.
 */
export const BeauticianHeroSceneIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[168px] h-[112px]' }) => {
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
      <svg viewBox="0 0 210 138" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`bhs-mirror-${uid}`} x1="150" y1="16" x2="202" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF6FA" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`bhs-skin-${uid}`} x1="48" y1="18" x2="90" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F3B892" />
          </linearGradient>
          <linearGradient id={`bhs-apron-${uid}`} x1="40" y1="68" x2="92" y2="136" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#172B27" />
            <stop offset="100%" stopColor="#003B31" />
          </linearGradient>
          <linearGradient id={`bhs-client-${uid}`} x1="120" y1="90" x2="178" y2="138" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF79B8" />
            <stop offset="100%" stopColor="#E04F4F" />
          </linearGradient>
        </defs>

        {/* Ambient sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M18 32 L21 24 L24 32 L32 35 L24 38 L21 46 L18 38 L10 35 Z" fill="#FDE047" />
          <path d="M106 16 L108 11 L110 16 L115 18 L110 20 L108 25 L106 20 L101 18 Z" fill="#FFFFFF" opacity="0.9" />
          <circle cx="14" cy="64" r="2.6" fill="#FDE047" />
        </g>

        {/* Lit Vanity Mirror on right */}
        <rect x="148" y="16" width="54" height="78" rx="8" fill="#F59E0B" />
        <rect x="154" y="22" width="42" height="66" rx="4.5" fill={`url(#bhs-mirror-${uid})`} />
        {/* Mirror bulbs */}
        <circle cx="151" cy="24" r="3" fill="#FFFBEB" />
        <circle cx="151" cy="42" r="3" fill="#FFFBEB" />
        <circle cx="151" cy="60" r="3" fill="#FFFBEB" />
        <circle cx="151" cy="78" r="3" fill="#FFFBEB" />
        <circle cx="199" cy="24" r="3" fill="#FFFBEB" />
        <circle cx="199" cy="42" r="3" fill="#FFFBEB" />
        <circle cx="199" cy="60" r="3" fill="#FFFBEB" />
        <circle cx="199" cy="78" r="3" fill="#FFFBEB" />
        <circle cx="166" cy="19" r="3" fill="#FFFBEB" />
        <circle cx="184" cy="19" r="3" fill="#FFFBEB" />

        {/* Vanity table & mini bottles */}
        <rect x="140" y="96" width="68" height="42" rx="6" fill="#F4C7E5" />
        <rect x="166" y="76" width="10" height="20" rx="3" fill="#00695C" />
        <rect x="180" y="81" width="9" height="15" rx="2.5" fill="#FF6B6B" />
        <rect x="192" y="74" width="10" height="22" rx="3" fill="#00897B" />

        {/* Beautician Character (Left) */}
        <g className="cartoon-anim-book">
          {/* Hair bun */}
          <circle cx="48" cy="30" r="12" fill="#172B27" />
          {/* Hair back */}
          <ellipse cx="67" cy="36" rx="21" ry="22" fill="#172B27" />
          {/* Body / Black salon top & apron */}
          <path d="M34 138 C36 96 48 76 69 76 C90 76 102 96 104 138 Z" fill={`url(#bhs-apron-${uid})`} />
          {/* Apron pocket with pink brushes */}
          <rect x="55" y="102" width="26" height="18" rx="4" fill="#1E4E48" stroke="#FF8585" strokeWidth="1.2" />
          <line x1="62" y1="103" x2="60" y2="91" stroke="#FFB3B3" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="69" y1="103" x2="69" y2="89" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="75" y1="103" x2="77" y2="92" stroke="#80CBC4" strokeWidth="2.5" strokeLinecap="round" />

          {/* Neck */}
          <rect x="63" y="61" width="11" height="15" rx="5" fill="#EEB089" />
          {/* Face */}
          <ellipse cx="70" cy="44" rx="18" ry="20" fill={`url(#bhs-skin-${uid})`} />
          {/* Bangs */}
          <path d="M52 40 C55 24 68 18 82 23 C87 26 89 33 88 39 C80 32 70 30 52 40 Z" fill="#172B27" />
          {/* Bindi + Eyes + Smile */}
          <circle cx="72" cy="38" r="1.4" fill="#E04F4F" />
          <circle cx="65" cy="43" r="2.2" fill="#172B27" />
          <circle cx="79" cy="43" r="2.2" fill="#172B27" />
          <ellipse cx="62" cy="49" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.6" />
          <ellipse cx="82" cy="49" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.6" />
          <path d="M67 53 Q73 58 79 53" stroke="#B91C68" strokeWidth="2" strokeLinecap="round" />

          {/* Arm holding makeup brush toward client */}
          <path d="M84 96 C98 92 108 82 114 68" stroke={`url(#bhs-skin-${uid})`} strokeWidth="10" strokeLinecap="round" />
          <circle cx="115" cy="65" r="5.5" fill={`url(#bhs-skin-${uid})`} />
          {/* Makeup brush */}
          <line x1="104" y1="67" x2="128" y2="63" stroke="#004D40" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="131" cy="62.5" rx="4.5" ry="3" fill="#A82626" />
        </g>

        {/* Client Character (Right) */}
        <g>
          {/* Hair */}
          <path d="M126 62 C126 42 142 36 156 40 C172 44 179 62 178 96 H132 Z" fill="#172B27" />
          {/* Pink spa top */}
          <path d="M114 138 C117 108 130 96 150 96 C170 96 182 108 184 138 Z" fill={`url(#bhs-client-${uid})`} />
          {/* Neck */}
          <rect x="142" y="83" width="12" height="15" rx="5" fill="#EEB089" />
          {/* Face */}
          <ellipse cx="146" cy="66" rx="18" ry="20" fill={`url(#bhs-skin-${uid})`} />
          {/* Spa headband */}
          <path d="M129 60 C134 45 154 44 164 56" stroke="#FFB3B3" strokeWidth="6" strokeLinecap="round" />
          {/* Closed relaxed eyes & serene smile */}
          <path d="M135 66 Q139 69 143 66" stroke="#172B27" strokeWidth="2" strokeLinecap="round" />
          <path d="M149 66 Q153 69 157 66" stroke="#172B27" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="136" cy="72" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="155" cy="72" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.65" />
          <path d="M141 77 Q146 81 151 77" stroke="#D94343" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon rose-gold makeup brush holder with blossoms for About Us.
 */
export const BeauticianAboutBrushBouquetIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[94px] h-[112px]' }) => {
  const uid = useId().replace(/:/g, '');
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
      <svg viewBox="0 0 112 128" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`bab-pot-${uid}`} x1="34" y1="64" x2="88" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F9C6C9" />
            <stop offset="100%" stopColor="#E19AA6" />
          </linearGradient>
        </defs>
        <g className="cartoon-anim-book">
          {/* Makeup brushes */}
          <line x1="48" y1="74" x2="30" y2="34" stroke="#B97B56" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="27" cy="27" rx="10" ry="13" transform="rotate(-24 27 27)" fill="#6D3B2A" />

          <line x1="60" y1="72" x2="58" y2="24" stroke="#C68662" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="58" cy="18" rx="12" ry="14" fill="#5A2E1F" />

          <line x1="72" y1="74" x2="86" y2="30" stroke="#B97B56" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="89" cy="24" rx="11" ry="13" transform="rotate(20 89 24)" fill="#7A4431" />

          {/* Rose-gold brush pot */}
          <rect x="38" y="68" width="48" height="48" rx="10" fill={`url(#bab-pot-${uid})`} stroke="#FFFFFF" strokeWidth="1.5" />
          <ellipse cx="62" cy="70" rx="23" ry="5" fill="#FDE2E7" />

          {/* Pink blossoms & green leaves at base */}
          <path d="M24 114 C12 106 10 95 16 88 C26 92 31 102 32 114 Z" fill="#34D399" />
          <path d="M88 114 C98 106 102 95 96 88 C86 92 81 102 80 114 Z" fill="#34D399" />

          <circle cx="32" cy="108" r="11" fill="#FF8585" />
          <circle cx="32" cy="108" r="4.5" fill="#FDE047" />
          <circle cx="50" cy="113" r="9.5" fill="#FB7185" />
          <circle cx="50" cy="113" r="3.8" fill="#FEF08A" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon folded spa towels, pink lotion dispenser & blossoms for Training Programme header.
 */
export const BeauticianProgrammeTowelSpaIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[96px] h-[64px]' }) => {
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
      <svg viewBox="0 0 124 80" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          {/* Green leaves */}
          <path d="M24 64 C10 56 8 42 15 32 C26 39 30 50 31 64 Z" fill="#22C55E" />
          <path d="M100 64 C114 56 116 42 109 32 C98 39 94 50 93 64 Z" fill="#22C55E" />
          {/* Pink lotion bottle */}
          <rect x="66" y="24" width="24" height="44" rx="7" fill="#FF6B6B" />
          <rect x="74" y="14" width="8" height="10" rx="2" fill="#004D40" />
          <path d="M70 14 H86" stroke="#004D40" strokeWidth="3.5" strokeLinecap="round" />
          {/* White cream bottle */}
          <rect x="86" y="38" width="18" height="30" rx="6" fill="#FFFFFF" stroke="#D6ECE3" strokeWidth="1.5" />
          {/* Folded towels */}
          <rect x="24" y="54" width="54" height="16" rx="7" fill="#FF8585" />
          <rect x="30" y="42" width="44" height="14" rx="6" fill="#80CBC4" />
          {/* Flowers */}
          <circle cx="28" cy="64" r="8" fill="#FFD6D6" />
          <circle cx="28" cy="64" r="3" fill="#F59E0B" />
          <circle cx="98" cy="64" r="8.5" fill="#FFB3B3" />
          <circle cx="98" cy="64" r="3.2" fill="#FBBF24" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Module 1 (Basic Hair Care & Styling) 2D cartoon illustration:
 * Pink hair dryer, wooden round brush & botanical leaf.
 */
export const BeauticianModuleHairIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[92px] h-[86px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 rounded-full bg-gradient-to-br from-[#F2FBF7] to-[#FFE8F4] p-2 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 100 94" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`bmh-dryer-${uid}`} x1="36" y1="14" x2="88" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6DB6" />
            <stop offset="100%" stopColor="#D61F82" />
          </linearGradient>
        </defs>
        <g className="cartoon-anim-book">
          {/* Green sprig */}
          <path d="M68 82 C78 72 86 64 90 54" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="80" cy="70" rx="6" ry="3" transform="rotate(-30 80 70)" fill="#22C55E" />
          <ellipse cx="87" cy="61" rx="5.5" ry="2.8" transform="rotate(-15 87 61)" fill="#34D399" />

          {/* Wooden Round Hairbrush */}
          <g transform="rotate(-20 26 56)">
            <rect x="21" y="54" width="9" height="28" rx="4.5" fill="#D97706" />
            <rect x="16" y="22" width="19" height="34" rx="9" fill="#7C3F2C" stroke="#522618" strokeWidth="1.5" />
            <line x1="12" y1="29" x2="39" y2="29" stroke="#3B1C12" strokeWidth="2" strokeLinecap="round" />
            <line x1="11" y1="37" x2="40" y2="37" stroke="#3B1C12" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="45" x2="39" y2="45" stroke="#3B1C12" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Pink Hair Dryer */}
          <path d="M56 46 L48 78 C47 82 50 84 53 84 H59 C62 84 64 81 65 77 L71 48 Z" fill="#D94343" />
          <path
            d="M40 24 C40 16 48 12 64 14 L88 18 V44 L64 48 C48 50 40 44 40 34 Z"
            fill={`url(#bmh-dryer-${uid})`}
          />
          <rect x="86" y="18" width="7" height="26" rx="3" fill="#004D40" />
          <circle cx="52" cy="31" r="8" fill="#004D40" stroke="#FFD6D6" strokeWidth="2" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Module 2 (Basic Skin Care) 2D cartoon illustration:
 * Serene woman with skincare glow, cream jar & lotion bottle.
 */
export const BeauticianModuleSkinIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[92px] h-[86px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 rounded-full bg-gradient-to-br from-[#FFF0F7] to-[#F2FBF7] p-2 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 100 94" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          {/* Botanical leaves */}
          <path d="M74 62 C88 54 94 42 88 30 C77 38 72 48 71 62 Z" fill="#22C55E" />
          {/* Hair bun & head */}
          <circle cx="48" cy="18" r="11" fill="#4B2820" />
          <ellipse cx="44" cy="44" rx="22" ry="25" fill="#FFE0C7" />
          {/* White spa headband */}
          <path d="M23 36 C28 18 58 18 65 36" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          {/* Soft sheet mask glow */}
          <ellipse cx="44" cy="46" rx="18" ry="20" fill="#FFFFFF" opacity="0.58" />
          {/* Closed peaceful eyes & smile */}
          <path d="M33 44 Q37 47 41 44" stroke="#004D40" strokeWidth="2" strokeLinecap="round" />
          <path d="M48 44 Q52 47 56 44" stroke="#004D40" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="34" cy="51" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="54" cy="51" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.65" />
          <path d="M40 57 Q44 61 49 57" stroke="#E85555" strokeWidth="2" strokeLinecap="round" />
          {/* Skincare lotion & cream jar */}
          <rect x="66" y="48" width="18" height="32" rx="6" fill="#FFFFFF" stroke="#D6ECE3" strokeWidth="1.5" />
          <rect x="71" y="40" width="8" height="8" rx="2" fill="#FF6B6B" />
          <rect x="46" y="66" width="24" height="16" rx="5" fill="#FFD6D6" stroke="#FF8585" strokeWidth="1.2" />
          <rect x="49" y="62" width="18" height="5" rx="2.5" fill="#FFFFFF" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Module 3 (Basic Facials) 2D cartoon illustration:
 * Golden serum oil bottle, folded pink spa towels, flower & leaves.
 */
export const BeauticianModuleFacialIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[92px] h-[86px]' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 rounded-full bg-gradient-to-br from-[#ECF5FF] to-[#E8F9F1] p-2 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 100 94" fill="none" className="w-full h-full overflow-visible">
        <g className="cartoon-anim-book">
          {/* Botanical leaves */}
          <path d="M18 68 C6 58 6 42 15 32 C25 40 28 54 27 68 Z" fill="#22C55E" />
          <path d="M84 56 C94 46 95 34 88 24 C78 32 76 44 76 56 Z" fill="#34D399" />

          {/* Golden Facial Oil Bottle */}
          <rect x="26" y="34" width="24" height="40" rx="8" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.6" />
          <rect x="33" y="23" width="10" height="11" rx="3" fill="#D97706" />
          <rect x="31" y="46" width="14" height="14" rx="3" fill="#FFFBEB" opacity="0.8" />

          {/* Stacked Pink Spa Towels */}
          <rect x="48" y="62" width="42" height="13" rx="6" fill="#FF8585" />
          <rect x="50" y="50" width="38" height="13" rx="6" fill="#FFB3B3" />
          <rect x="52" y="39" width="34" height="12" rx="5.5" fill="#FFD6D6" />

          {/* White spa flower */}
          <circle cx="30" cy="70" r="10" fill="#FFFFFF" stroke="#FFD6D6" strokeWidth="1.5" />
          <circle cx="30" cy="70" r="3.8" fill="#F59E0B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Pink Beautician Equipment Bag with comb, brushes & bottle
 * for the Important Equipment Notice card.
 */
export const BeauticianEquipmentBagIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[94px] h-[78px]' }) => {
  const uid = useId().replace(/:/g, '');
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
      <svg viewBox="0 0 112 92" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`beb-bag-${uid}`} x1="18" y1="38" x2="96" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF79BA" />
            <stop offset="100%" stopColor="#D61F82" />
          </linearGradient>
        </defs>
        <g className="cartoon-anim-book">
          {/* Tools poking out */}
          <g transform="rotate(-22 24 30)">
            <rect x="18" y="12" width="12" height="36" rx="3" fill="#172B27" />
            <line x1="14" y1="18" x2="20" y2="18" stroke="#172B27" strokeWidth="2.5" />
            <line x1="14" y1="24" x2="20" y2="24" stroke="#172B27" strokeWidth="2.5" />
            <line x1="14" y1="30" x2="20" y2="30" stroke="#172B27" strokeWidth="2.5" />
          </g>
          <rect x="38" y="20" width="14" height="28" rx="4" fill="#80CBC4" />
          <line x1="60" y1="46" x2="58" y2="14" stroke="#6D3B2A" strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="58" cy="11" rx="6" ry="5" fill="#4B2820" />
          <line x1="74" y1="46" x2="80" y2="15" stroke="#A82626" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="81" cy="12" rx="5.5" ry="4.5" fill="#522618" />

          {/* Pink Vanity Handbag */}
          <path
            d="M22 44 C22 39 26 36 31 36 H83 C88 36 92 39 92 44 L97 76 C98 81 94 86 88 86 H26 C20 86 16 81 17 76 Z"
            fill={`url(#beb-bag-${uid})`}
          />
          <path d="M20 46 L57 60 L94 46" stroke="#FFD6D6" strokeWidth="2" opacity="0.7" />
          <circle cx="57" cy="59" r="5" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Friendly Female Beautician giving an encouraging thumbs-up
 * for the Registration CTA section.
 */
export const BeauticianCtaCharacterIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[96px] h-[116px]' }) => {
  const uid = useId().replace(/:/g, '');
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
      <svg viewBox="0 0 116 142" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`bcc-skin-${uid}`} x1="34" y1="20" x2="82" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F3B892" />
          </linearGradient>
        </defs>
        <g className="cartoon-anim-book">
          {/* Hair back */}
          <path d="M24 54 C24 22 42 10 62 14 C82 18 90 36 86 78 H28 Z" fill="#172B27" />
          {/* Salon apron + purple top */}
          <path d="M16 142 C18 100 32 84 56 84 C78 84 92 100 94 142 Z" fill="#172B27" />
          <path d="M34 86 L24 110 H36 L44 86 Z" fill="#00897B" />
          <path d="M74 86 L84 110 H72 L64 86 Z" fill="#00897B" />
          {/* Pocket with brushes */}
          <rect x="38" y="114" width="32" height="22" rx="5" fill="#1E4E48" stroke="#FF8585" strokeWidth="1.4" />
          <line x1="46" y1="115" x2="43" y2="100" stroke="#FFB3B3" strokeWidth="3" strokeLinecap="round" />
          <line x1="54" y1="115" x2="54" y2="97" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
          <line x1="62" y1="115" x2="65" y2="101" stroke="#80CBC4" strokeWidth="3" strokeLinecap="round" />

          {/* Neck */}
          <rect x="49" y="68" width="12" height="16" rx="5" fill="#EEB089" />
          {/* Face */}
          <ellipse cx="56" cy="48" rx="22" ry="24" fill={`url(#bcc-skin-${uid})`} />
          {/* Hair bangs */}
          <path d="M34 44 C37 24 52 16 68 21 C76 24 78 33 78 42 C68 34 54 32 34 44 Z" fill="#172B27" />
          {/* Bindi, eyes, rosy cheeks & joyful smile */}
          <circle cx="56" cy="40" r="1.6" fill="#E04F4F" />
          <circle cx="47" cy="47" r="2.7" fill="#172B27" />
          <circle cx="65" cy="47" r="2.7" fill="#172B27" />
          <circle cx="48" cy="46" r="0.9" fill="#FFFFFF" />
          <circle cx="66" cy="46" r="0.9" fill="#FFFFFF" />
          <ellipse cx="42" cy="54" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="70" cy="54" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <path d="M49 58 Q56 65 63 58 Z" fill="#D94343" />
          <path d="M51 58 H61" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />

          {/* Thumbs-up hand */}
          <path d="M84 114 C94 106 98 96 98 84" stroke={`url(#bcc-skin-${uid})`} strokeWidth="11" strokeLinecap="round" />
          <circle cx="98" cy="80" r="8" fill={`url(#bcc-skin-${uid})`} />
          <path d="M97 74 V65 C97 62 102 62 102 65 V74" fill={`url(#bcc-skin-${uid})`} />
        </g>
      </svg>
    </span>
  );
};
