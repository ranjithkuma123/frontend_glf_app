import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';

export interface IsoRosetteBadgeProps {
  variant: 'qms' | 'eoms';
  standardCode: string;
  className?: string;
}

/**
 * Gleaming Gold ISO Certification Seal Medal with gold laurel branches,
 * subtle animated specular shine sweep, and colour-coded ribbons:
 * - Violet ribbons for ISO 9001:2015 (QMS)
 * - Cyan-to-Blue ribbons for ISO 21001:2018 (EOMS)
 *
 * Authenticity notice:
 * - Renders ONLY the verified supplied standard code and "CERTIFIED" label —
 *   never invents accreditation bodies, signatures, or fake certificate docs.
 */
export const IsoRosetteBadge: React.FC<IsoRosetteBadgeProps> = ({
  variant,
  standardCode,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();
  const isEoms = variant === 'eoms';

  const [, codeSuffix = standardCode] = standardCode.split(' ');

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 132 114"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`iso-gold-outer-${uid}`} x1="28" y1="10" x2="104" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="38%" stopColor="#F59E0B" />
            <stop offset="76%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>

          <linearGradient id={`iso-gold-face-${uid}`} x1="38" y1="18" x2="94" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="45%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <linearGradient id={`iso-rib-${uid}`} x1="42" y1="74" x2="90" y2="108" gradientUnits="userSpaceOnUse">
            {isEoms ? (
              <>
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="55%" stopColor="#06B6D4" />
                <stop offset="100%" stopColor="#2563EB" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#26A69A" />
                <stop offset="55%" stopColor="#00695C" />
                <stop offset="100%" stopColor="#004D40" />
              </>
            )}
          </linearGradient>

          <clipPath id={`iso-face-clip-${uid}`}>
            <circle cx="66" cy="50" r="28" />
          </clipPath>

          <filter id={`iso-sh-${uid}`} x="-14%" y="-14%" width="128%" height="128%">
            <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#B45309" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Left & Right Gold Laurel Branches */}
        <g className="cartoon-anim-leaf-left">
          <path d="M35 80C17 70 11 49 19 29" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="14" cy="54" rx="6.2" ry="2.8" transform="rotate(-35 14 54)" fill="#FBBF24" />
          <ellipse cx="16" cy="40" rx="5.8" ry="2.6" transform="rotate(-16 16 40)" fill="#FDE68A" />
          <ellipse cx="21" cy="67" rx="6.2" ry="2.8" transform="rotate(-52 21 67)" fill="#F59E0B" />
          <ellipse cx="26" cy="48" rx="5.2" ry="2.3" transform="rotate(24 26 48)" fill="#FCD34D" />
          <ellipse cx="22" cy="30" rx="5" ry="2.2" transform="rotate(-4 22 30)" fill="#FEF08A" />
        </g>

        <g className="cartoon-anim-leaf-right">
          <path d="M97 80C115 70 121 49 113 29" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="118" cy="54" rx="6.2" ry="2.8" transform="rotate(35 118 54)" fill="#FBBF24" />
          <ellipse cx="116" cy="40" rx="5.8" ry="2.6" transform="rotate(16 116 40)" fill="#FDE68A" />
          <ellipse cx="111" cy="67" rx="6.2" ry="2.8" transform="rotate(52 111 67)" fill="#F59E0B" />
          <ellipse cx="106" cy="48" rx="5.2" ry="2.3" transform="rotate(-24 106 48)" fill="#FCD34D" />
          <ellipse cx="110" cy="30" rx="5" ry="2.2" transform="rotate(4 110 30)" fill="#FEF08A" />
        </g>

        {/* Gold Medallion + Violet/Cyan Ribbons */}
        <g className="cartoon-anim-cap" filter={`url(#iso-sh-${uid})`}>
          {/* Ribbon Tails */}
          <path
            d="M47 74L35 106L52 99L59 108L64 78Z"
            fill={`url(#iso-rib-${uid})`}
            stroke={isEoms ? '#1D4ED8' : '#003D33'}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M85 74L97 106L80 99L73 108L68 78Z"
            fill={`url(#iso-rib-${uid})`}
            stroke={isEoms ? '#1D4ED8' : '#003D33'}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Scalloped Outer Gold Seal Ring */}
          <circle
            cx="66"
            cy="50"
            r="34"
            fill={`url(#iso-gold-outer-${uid})`}
            stroke="#B45309"
            strokeWidth="1.4"
          />
          {/* Inner Cream-Gold Medal Face */}
          <circle
            cx="66"
            cy="50"
            r="28.2"
            fill={`url(#iso-gold-face-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <circle
            cx="66"
            cy="50"
            r="25"
            fill="none"
            stroke="#D97706"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />

          {/* Subtle Animated Gold Specular Shine Sweep */}
          <g clipPath={`url(#iso-face-clip-${uid})`}>
            <g className="cartoon-anim-mirror-shine">
              <path d="M48 18L59 18L44 82L33 82Z" fill="#FFFFFF" fillOpacity="0.48" />
              <path d="M64 18L69 18L54 82L49 82Z" fill="#FFFFFF" fillOpacity="0.28" />
            </g>
          </g>

          {/* Verified ISO Standard Text */}
          <text
            x="66"
            y="41.5"
            textAnchor="middle"
            fill="#172B27"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="12"
            letterSpacing="0.04em"
          >
            ISO
          </text>
          <text
            x="66"
            y="54.5"
            textAnchor="middle"
            fill="#172B27"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="10.2"
          >
            {codeSuffix}
          </text>
          <text
            x="66"
            y="65.5"
            textAnchor="middle"
            fill="#78350F"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="7.4"
            letterSpacing="0.08em"
          >
            CERTIFIED
          </text>
        </g>

        {/* Subtle Sparkle */}
        <g className="cartoon-anim-sparkle">
          <path
            d="M104 14L106 18.2L110.2 20.2L106 22.2L104 26.4L102 22.2L97.8 20.2L102 18.2L104 14Z"
            fill="#F59E0B"
          />
        </g>
      </svg>
    </span>
  );
};

/**
 * Left hero gold star certification medal with violet & gold ribbons.
 */
export const IsoHeroMedalIcon: React.FC<{ className?: string }> = ({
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
        viewBox="0 0 74 86"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`hm-gold-${uid}`} x1="12" y1="8" x2="62" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`hm-star-${uid}`} x1="24" y1="18" x2="50" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <clipPath id={`hm-clip-${uid}`}>
            <circle cx="37" cy="33" r="22" />
          </clipPath>
          <filter id={`hm-sh-${uid}`} x="-16%" y="-16%" width="132%" height="132%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#172B27" floodOpacity="0.42" />
          </filter>
        </defs>

        <g className="cartoon-anim-cap" filter={`url(#hm-sh-${uid})`}>
          {/* Ribbons */}
          <path
            d="M24 50L15 79L28 73L34 80L36 54Z"
            fill="#00695C"
            stroke="#FBBF24"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M50 50L59 79L46 73L40 80L38 54Z"
            fill="#F59E0B"
            stroke="#FEF08A"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />

          {/* Scalloped Medal Body */}
          <circle cx="37" cy="33" r="25" fill={`url(#hm-gold-${uid})`} stroke="#FEF08A" strokeWidth="1.6" />
          <circle cx="37" cy="33" r="19.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" />

          {/* Shine sweep */}
          <g clipPath={`url(#hm-clip-${uid})`}>
            <g className="cartoon-anim-mirror-shine">
              <path d="M24 10L32 10L20 56L12 56Z" fill="#FFFFFF" fillOpacity="0.55" />
            </g>
          </g>

          {/* Center Violet Star */}
          <path
            d="M37 20.5L40.4 27.6L48.2 28.7L42.5 34.2L43.9 42L37 38.3L30.1 42L31.5 34.2L25.8 28.7L33.6 27.6L37 20.5Z"
            fill={`url(#hm-star-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        </g>

        <g className="cartoon-anim-sparkle">
          <path d="M62 8L63.8 12L67.8 13.8L63.8 15.6L62 19.6L60.2 15.6L56.2 13.8L60.2 12L62 8Z" fill="#FEF08A" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Right hero ISO certificate + graduation cap + stacked books + gold laurel
 * vector cluster matching the premium reference banner.
 */
export const IsoHeroCertificateCluster: React.FC<{ className?: string }> = ({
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
        viewBox="0 0 176 116"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`hc-frame-${uid}`} x1="34" y1="10" x2="108" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`hc-bk1-${uid}`} x1="96" y1="74" x2="164" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`hc-bk2-${uid}`} x1="98" y1="58" x2="164" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#FF6B6B" />
          </linearGradient>
          <linearGradient id={`hc-cap-${uid}`} x1="94" y1="26" x2="164" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#25635A" />
            <stop offset="55%" stopColor="#1C4A44" />
            <stop offset="100%" stopColor="#003B31" />
          </linearGradient>
          <filter id={`hc-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#172B27" floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Left & Right Gold Laurel Branches */}
        <g className="cartoon-anim-leaf-left">
          <path d="M29 94C13 78 10 54 19 30" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="14" cy="58" rx="6.5" ry="2.8" transform="rotate(-38 14 58)" fill="#FBBF24" />
          <ellipse cx="16" cy="43" rx="6" ry="2.6" transform="rotate(-18 16 43)" fill="#FDE68A" />
          <ellipse cx="20" cy="74" rx="6.5" ry="2.8" transform="rotate(-54 20 74)" fill="#F59E0B" />
          <ellipse cx="27" cy="52" rx="5.2" ry="2.3" transform="rotate(24 27 52)" fill="#FEF08A" />
        </g>

        <g className="cartoon-anim-leaf-right">
          <path d="M150 96C165 80 170 56 161 32" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="165" cy="58" rx="6.5" ry="2.8" transform="rotate(38 165 58)" fill="#FBBF24" />
          <ellipse cx="163" cy="43" rx="6" ry="2.6" transform="rotate(18 163 43)" fill="#FDE68A" />
          <ellipse cx="158" cy="74" rx="6.5" ry="2.8" transform="rotate(54 158 74)" fill="#F59E0B" />
          <ellipse cx="152" cy="52" rx="5.2" ry="2.3" transform="rotate(-24 152 52)" fill="#FEF08A" />
        </g>

        <g filter={`url(#hc-sh-${uid})`}>
          {/* Framed Decorative ISO Certificate Artwork (no fake certificate numbers) */}
          <g className="cartoon-anim-book" transform="rotate(-4 68 58)">
            <rect
              x="36"
              y="14"
              width="66"
              height="86"
              rx="10"
              fill={`url(#hc-frame-${uid})`}
              stroke="#FEF08A"
              strokeWidth="1.4"
            />
            <rect x="42" y="20" width="54" height="74" rx="6" fill="#FFFDF7" />
            <rect x="46" y="24" width="46" height="66" rx="4" fill="none" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1" />

            <text
              x="69"
              y="40"
              textAnchor="middle"
              fill="#172B27"
              fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
              fontWeight="800"
              fontSize="13.5"
            >
              ISO
            </text>
            <text
              x="69"
              y="52"
              textAnchor="middle"
              fill="#004D40"
              fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
              fontWeight="700"
              fontSize="9.5"
            >
              Certified
            </text>

            {/* Abstract decorative document lines */}
            <rect x="52" y="60" width="34" height="3.2" rx="1.6" fill="#B7DFD1" />
            <rect x="52" y="67" width="22" height="3.2" rx="1.6" fill="#E8F9F1" />
            <rect x="52" y="75" width="16" height="3" rx="1.5" fill="#FDE68A" />

            {/* Corner Mini Gold Seal on Frame */}
            <path d="M80 83L77 96L83 93L87 96L86 83Z" fill="#00695C" />
            <circle cx="83" cy="79" r="9" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.2" />
            <path d="M83 74L84.4 77L87.8 77.5L85.3 79.8L85.9 83L83 81.4L80.1 83L80.7 79.8L78.2 77.5L81.6 77L83 74Z" fill="#FFFFFF" />
          </g>

          {/* Stacked Educational Books + Floating Graduation Cap on Right */}
          <g>
            {/* Bottom Blue Book */}
            <path
              d="M99 81C99 78.2 101.4 76.2 104.2 76.8L152 86.2C154.8 86.8 156.6 89.2 156.2 92C155.8 94.8 153.2 96.6 150.4 96L102.6 86.8C100.2 86.2 99 83.8 99 81Z"
              fill={`url(#hc-bk1-${uid})`}
              stroke="#1D4ED8"
              strokeWidth="1.3"
            />
            <path d="M103.5 80.5L150 89.6L149.5 92.8L103 83.7Z" fill="#E6F5F3" />

            {/* Top Warm Amber-Pink Book */}
            <path
              d="M101 66.5C101 63.6 103.5 61.6 106.4 62.2L153 71.5C155.8 72 157.6 74.5 157.2 77.3C156.8 80.1 154.2 82 151.4 81.4L104.8 72.2C102.3 71.6 101 69.2 101 66.5Z"
              fill={`url(#hc-bk2-${uid})`}
              stroke="#B45309"
              strokeWidth="1.3"
            />
            <path d="M105.5 66L151 75L150.5 78.2L105 69.2Z" fill="#FFFBEB" />

            {/* Floating Graduation Cap */}
            <g className="cartoon-anim-cap">
              <path
                d="M112 48L130 42L148 48V58.5C148 61.8 140 64.5 130 64.5C120 64.5 112 61.8 112 58.5V48Z"
                fill="#1C4A44"
                stroke="#003B31"
                strokeWidth="1.3"
              />
              <path
                d="M130 29L165 41.2C166.8 41.8 166.8 44.2 165 44.8L130 57.2L95 44.8C93.2 44.2 93.2 41.8 95 41.2L130 29Z"
                fill={`url(#hc-cap-${uid})`}
                stroke="#003B31"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path d="M109 42L130 34.8L150 41.8" stroke="#26A69A" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.6" />
              <circle cx="130" cy="42" r="2.5" fill="#FEF08A" />
              {/* Gold Tassel */}
              <path d="M132 42.3C142 43.8 150 47.6 152 54.5L152.5 65" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
              <ellipse cx="152.5" cy="67.5" rx="3" ry="4.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
            </g>
          </g>
        </g>

        {/* Subtle Hero Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M108 12L109.8 16L113.8 17.8L109.8 19.6L108 23.6L106.2 19.6L102.2 17.8L106.2 16L108 12Z" fill="#FEF08A" />
          <circle cx="164" cy="24" r="2.2" fill="#FF8585" />
        </g>
      </svg>
    </span>
  );
};
