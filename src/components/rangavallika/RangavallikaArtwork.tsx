import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

/**
 * Hero bottom-right 2D animated illustration: Traditional floral Mandala
 * behind a glowing golden-orange earthen Diya lamp resting on pink lotus petals.
 */
export const RangavallikaHeroMandalaDiyaIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[98px] h-[88px]' }) => {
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
      <svg viewBox="0 0 120 110" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id={`rmd-glow-${uid}`} cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#F47B20" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#00695C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rmd-diya-${uid}`} x1="34" y1="74" x2="86" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="55%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
        </defs>

        {/* Soft festive glow */}
        <circle cx="60" cy="58" r="50" fill={`url(#rmd-glow-${uid})`} />

        {/* Ornamental Floral Mandala Arcs */}
        <g opacity="0.88" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 10 C67 24 72 34 60 48 C48 34 53 24 60 10 Z" fill="#80CBC4" fillOpacity="0.22" />
          <path d="M90 22 C84 36 78 44 62 50 C70 36 78 28 90 22 Z" fill="#FFB3B3" fillOpacity="0.22" />
          <path d="M30 22 C36 36 42 44 58 50 C50 36 42 28 30 22 Z" fill="#FFB3B3" fillOpacity="0.22" />
          <path d="M106 48 C92 54 82 58 64 56 C76 46 88 44 106 48 Z" fill="#80CBC4" fillOpacity="0.18" />
          <path d="M14 48 C28 54 38 58 56 56 C44 46 32 44 14 48 Z" fill="#80CBC4" fillOpacity="0.18" />
          <circle cx="60" cy="56" r="24" strokeDasharray="3 4" opacity="0.7" />
        </g>

        {/* Sparkle accents */}
        <g className="cartoon-anim-sparkle">
          <circle cx="24" cy="30" r="2.2" fill="#FDE047" />
          <circle cx="96" cy="28" r="2.4" fill="#FFFFFF" />
          <circle cx="104" cy="64" r="2" fill="#FDE047" />
        </g>

        {/* Pink Lotus Base Petals */}
        <g className="cartoon-anim-book">
          <ellipse cx="38" cy="92" rx="14" ry="6" transform="rotate(14 38 92)" fill="#FF8585" />
          <ellipse cx="82" cy="92" rx="14" ry="6" transform="rotate(-14 82 92)" fill="#FF8585" />
          <ellipse cx="60" cy="96" rx="18" ry="6.5" fill="#F47B20" />

          {/* Golden-Terracotta Diya Lamp */}
          <path
            d="M34 76 C36 90 47 95 60 95 C73 95 84 90 86 76 C77 81 69 83 60 83 C51 83 43 81 34 76 Z"
            fill={`url(#rmd-diya-${uid})`}
            stroke="#FDE047"
            strokeWidth="1.2"
          />
          <ellipse cx="60" cy="76.5" rx="22" ry="5" fill="#FBBF24" />
        </g>

        {/* Flickering Warm Flame */}
        <g className="cartoon-anim-cap">
          <path
            d="M60 40 C68 52 72 62 67 71 C64.5 75.5 55.5 75.5 53 71 C48 62 52 52 60 40 Z"
            fill="#F97316"
          />
          <path
            d="M60 48 C65 56 67 63 64 69 C62.5 72 57.5 72 56 69 C53 63 55 56 60 48 Z"
            fill="#FEF08A"
          />
          <ellipse cx="60" cy="65" rx="3" ry="5" fill="#FFFFFF" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Traditional Festive Kalash Pot with Marigolds & Mango Leaves
 * for the About Rangavallika card.
 */
export const RangavallikaAboutKalashIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[96px] h-[82px]' }) => {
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
      <svg viewBox="0 0 120 96" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`rak-pot-${uid}`} x1="34" y1="30" x2="86" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#00796B" />
          </linearGradient>
        </defs>

        {/* Soft lavender watercolor backing */}
        <ellipse cx="62" cy="62" rx="48" ry="30" fill="#E8F9F1" opacity="0.72" />

        <g className="cartoon-anim-book">
          {/* Mango leaves */}
          <path d="M40 42 C24 30 22 18 32 16 C40 22 44 32 45 42 Z" fill="#16A34A" />
          <path d="M80 42 C96 30 98 18 88 16 C80 22 76 32 75 42 Z" fill="#16A34A" />
          <path d="M26 78 C12 72 10 60 18 54 C28 60 32 68 32 78 Z" fill="#22C55E" />
          <path d="M94 78 C108 72 110 60 102 54 C92 60 88 68 88 78 Z" fill="#22C55E" />

          {/* White festive coconut/rice mound */}
          <ellipse cx="60" cy="30" rx="16" ry="12" fill="#FFFBEB" stroke="#D6ECE3" strokeWidth="1.2" />

          {/* Decorated Kalash Pot */}
          <ellipse cx="60" cy="58" rx="23" ry="22" fill={`url(#rak-pot-${uid})`} stroke="#FDE047" strokeWidth="1.4" />
          <rect x="44" y="34" width="32" height="8" rx="4" fill="#D97706" stroke="#FEF08A" strokeWidth="1" />
          {/* Ornamental zig-zag motif */}
          <path
            d="M40 58 L47 52 L54 58 L60 52 L66 58 L73 52 L80 58"
            stroke="#FEF08A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="66" r="3" fill="#FDE047" />

          {/* Vibrant Marigold flowers */}
          <circle cx="34" cy="76" r="9.5" fill="#F59E0B" />
          <circle cx="34" cy="76" r="5" fill="#FDE047" />
          <circle cx="48" cy="80" r="8.5" fill="#FB923C" />
          <circle cx="48" cy="80" r="4" fill="#FDE047" />
          <circle cx="76" cy="78" r="9.5" fill="#F59E0B" />
          <circle cx="76" cy="78" r="5" fill="#FEF08A" />
          <circle cx="90" cy="74" r="8" fill="#FB923C" />
          <circle cx="90" cy="74" r="4" fill="#FDE047" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Indian Woman in Purple-Gold Saree Drawing a Vibrant Rangoli
 * with colorful powder bowls (for Why Participate? section).
 */
export const RangavallikaWomanDrawingIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[126px] h-[142px]' }) => {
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
      <svg viewBox="0 0 146 164" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`rwd-skin-${uid}`} x1="42" y1="16" x2="90" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F3B892" />
          </linearGradient>
          <linearGradient id={`rwd-saree-${uid}`} x1="44" y1="68" x2="128" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="55%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>

        {/* Vibrant Floor Rangoli Star Design */}
        <g>
          <ellipse cx="64" cy="140" rx="46" ry="15" fill="#E8F9F1" />
          <ellipse cx="64" cy="140" rx="36" ry="11" fill="#FF8585" opacity="0.82" />
          <ellipse cx="64" cy="140" rx="26" ry="8" fill="#FBBF24" />
          <ellipse cx="64" cy="140" rx="16" ry="5" fill="#38BDF8" />
          <ellipse cx="64" cy="140" rx="8" ry="2.8" fill="#00695C" />
          {/* Petal dots */}
          <circle cx="24" cy="140" r="2.8" fill="#F47B20" />
          <circle cx="104" cy="140" r="2.8" fill="#F47B20" />
          <circle cx="40" cy="130" r="2.5" fill="#F59E0B" />
          <circle cx="88" cy="130" r="2.5" fill="#F59E0B" />
          <circle cx="40" cy="150" r="2.5" fill="#00695C" />
          <circle cx="88" cy="150" r="2.5" fill="#00695C" />
        </g>

        {/* Colourful Powder Bowls */}
        <g>
          <path d="M10 128 H34 L30 137 H14 Z" fill="#80CBC4" />
          <ellipse cx="22" cy="128" rx="11" ry="4" fill="#FDE047" />
          <path d="M108 148 H134 L130 158 H112 Z" fill="#00796B" />
          <ellipse cx="121" cy="148" rx="12" ry="4.5" fill="#F47B20" />
        </g>

        {/* Graceful Woman Kneeling & Drawing Rangoli */}
        <g className="cartoon-anim-book">
          {/* Hair & Jasmine Gajra Flowers */}
          <circle cx="94" cy="36" r="14" fill="#172B27" />
          <circle cx="101" cy="27" r="3.2" fill="#FFFFFF" />
          <circle cx="105" cy="34" r="3.2" fill="#FFFFFF" />
          <circle cx="103" cy="41" r="3.2" fill="#FFFFFF" />

          {/* Purple-Gold Draped Saree Body */}
          <path
            d="M66 72 C76 66 104 68 118 86 C132 104 134 128 122 140 H70 C62 124 60 98 66 72 Z"
            fill={`url(#rwd-saree-${uid})`}
          />
          {/* Pink Blouse */}
          <path d="M62 72 C72 68 88 70 96 82 L84 96 L58 88 Z" fill="#F47B20" />
          {/* Golden Saree Pallu Border */}
          <path d="M72 72 L114 136" stroke="#FBBF24" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M78 70 L120 132" stroke="#FDE047" strokeWidth="1.6" strokeLinecap="round" />

          {/* Head & Face */}
          <ellipse cx="68" cy="40" rx="20" ry="22" fill={`url(#rwd-skin-${uid})`} />
          {/* Hair bangs */}
          <path d="M48 38 C50 18 68 12 84 20 C90 25 90 36 87 43 C78 33 66 30 48 38 Z" fill="#172B27" />
          {/* Bindi, expressive eyes & warm smile */}
          <circle cx="62" cy="34" r="1.7" fill="#E04F4F" />
          <circle cx="57" cy="41" r="2.5" fill="#172B27" />
          <circle cx="71" cy="41" r="2.5" fill="#172B27" />
          <ellipse cx="53" cy="47" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="75" cy="47" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.65" />
          <path d="M60 51 Q65 56 71 51" stroke="#B91C68" strokeWidth="2" strokeLinecap="round" />
          {/* Gold Jhumka earring */}
          <circle cx="84" cy="47" r="3" fill="#FBBF24" />

          {/* Arms reaching toward Rangoli */}
          <path d="M62 84 C50 98 44 114 44 128" stroke={`url(#rwd-skin-${uid})`} strokeWidth="9.5" strokeLinecap="round" />
          <path d="M84 90 C78 106 74 118 68 131" stroke={`url(#rwd-skin-${uid})`} strokeWidth="9.5" strokeLinecap="round" />
          {/* Gold bangles */}
          <circle cx="44" cy="122" r="4.5" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="70" cy="124" r="4.5" stroke="#FBBF24" strokeWidth="2" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Translucent Royal Heritage Archway silhouette for the Rangavallika CTA Banner.
 */
export const RangavallikaCtaHeritageArchIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[120px] h-[112px]' }) => {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-end shrink-0 opacity-30 ${className}`}
    >
      <svg viewBox="0 0 130 120" fill="none" className="w-full h-full">
        {/* Left & Right Minarets */}
        <rect x="18" y="30" width="14" height="86" rx="2" stroke="#FFFFFF" strokeWidth="1.6" />
        <path d="M18 30 C18 20 32 20 32 30 Z" stroke="#FFFFFF" strokeWidth="1.6" />
        <line x1="25" y1="14" x2="25" y2="21" stroke="#FFFFFF" strokeWidth="1.6" />

        <rect x="98" y="30" width="14" height="86" rx="2" stroke="#FFFFFF" strokeWidth="1.6" />
        <path d="M98 30 C98 20 112 20 112 30 Z" stroke="#FFFFFF" strokeWidth="1.6" />
        <line x1="105" y1="14" x2="105" y2="21" stroke="#FFFFFF" strokeWidth="1.6" />

        {/* Central Archway Structure */}
        <rect x="32" y="54" width="66" height="62" stroke="#FFFFFF" strokeWidth="1.6" />
        <path d="M46 116 V86 C46 72 84 72 84 86 V116" stroke="#FFFFFF" strokeWidth="1.8" />
        <path d="M36 54 H94 M36 66 H94" stroke="#FFFFFF" strokeWidth="1.4" />
        <rect x="44" y="42" width="10" height="12" rx="5" stroke="#FFFFFF" strokeWidth="1.4" />
        <rect x="60" y="40" width="10" height="14" rx="5" stroke="#FFFFFF" strokeWidth="1.4" />
        <rect x="76" y="42" width="10" height="12" rx="5" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>
    </span>
  );
};
