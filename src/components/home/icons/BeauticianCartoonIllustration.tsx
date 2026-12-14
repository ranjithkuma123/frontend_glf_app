import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';
import type { CartoonIconProps } from './ProgramsCartoonIcon.tsx';

/**
 * Bottom-right photo corner 2D cartoon illustration for Beautician Training:
 * Open lavender-pink compact powder mirror with subtle shine, pink brush cup
 * with fluffy makeup brushes, skincare serum bottle, and sparkles.
 */
export const BeauticianPhotoCornerKit: React.FC<CartoonIconProps> = ({ className = '' }) => {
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
          <linearGradient id={`bk-frame-${uid}`} x1="18" y1="16" x2="66" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="55%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`bk-glass-${uid}`} x1="22" y1="22" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor="#E6F5F3" />
            <stop offset="100%" stopColor="#FFF0F0" />
          </linearGradient>
          <linearGradient id={`bk-handle-${uid}`} x1="68" y1="48" x2="86" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`bk-bristle-${uid}`} x1="68" y1="26" x2="86" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD6D6" />
            <stop offset="48%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#00897B" />
          </linearGradient>
          <clipPath id={`bk-mclip-${uid}`}>
            <circle cx="42" cy="43" r="19" />
          </clipPath>
          <filter id={`bk-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#A82626" floodOpacity="0.24" />
          </filter>
        </defs>

        <g filter={`url(#bk-sh-${uid})`}>
          {/* Standing Rose-Pink Cosmetic Mirror */}
          <g>
            {/* Stand Base */}
            <rect x="38.5" y="65" width="7" height="14" rx="3" fill="#E85555" />
            <ellipse cx="42" cy="80.5" rx="19" ry="5.2" fill={`url(#bk-frame-${uid})`} stroke="#A82626" strokeWidth="1.2" />
            <ellipse cx="42" cy="79.5" rx="12" ry="2.2" fill="#FFD6D6" fillOpacity="0.55" />

            {/* Mirror Ring & Glass */}
            <circle cx="42" cy="43" r="23.5" fill={`url(#bk-frame-${uid})`} stroke="#A82626" strokeWidth="1.4" />
            <circle cx="42" cy="43" r="19" fill={`url(#bk-glass-${uid})`} stroke="#FFFFFF" strokeWidth="1.4" />

            {/* Animated Mirror Shine */}
            <g clipPath={`url(#bk-mclip-${uid})`}>
              <g className="cartoon-anim-mirror-shine">
                <path d="M32 21L41 21L31 65L22 65Z" fill="#FFFFFF" fillOpacity="0.82" />
                <path d="M46 21L50.5 21L40.5 65L36 65Z" fill="#FFFFFF" fillOpacity="0.45" />
              </g>
            </g>
          </g>

          {/* Plush Violet & Pink Makeup Brush */}
          <g className="cartoon-anim-brush">
            <g transform="rotate(8 76 58)">
              {/* Tapered Violet Handle */}
              <path
                d="M71.5 55H80.5L79 81.5C78.8 83.6 77.6 85 76 85C74.4 85 73.2 83.6 73 81.5L71.5 55Z"
                fill={`url(#bk-handle-${uid})`}
                stroke="#003D33"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Silver-Lavender Ferrule */}
              <rect x="70.5" y="47" width="11" height="9" rx="2.2" fill="#F2FBF7" stroke="#00897B" strokeWidth="1.1" />
              {/* Fluffy Pink-Violet Bristles */}
              <path
                d="M68.5 47.5C65.5 39 69.2 29 76 29C82.8 29 86.5 39 83.5 47.5H68.5Z"
                fill={`url(#bk-bristle-${uid})`}
                stroke="#C93B3B"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path d="M73 34C72.2 38 72.4 42 73.4 45.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.6" />
            </g>
          </g>
        </g>

        {/* Cosmetic Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M78 16L79.6 19.6L83.2 21.2L79.6 22.8L78 26.4L76.4 22.8L72.8 21.2L76.4 19.6L78 16Z" fill="#FF6B6B" />
          <circle cx="17" cy="24" r="2.2" fill="#F59E0B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Floating 2D cartoon plush makeup brush with cosmetic sparkles,
 * perched on the top-right corner of the Beautician lavender info panel.
 */
export const BeauticianInfoBrush: React.FC<CartoonIconProps> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 82 82"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <radialGradient id={`bi-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF0F0" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#E8F9F1" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`bi-tip-${uid}`} x1="34" y1="12" x2="62" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD6D6" />
            <stop offset="48%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#00897B" />
          </linearGradient>
          <linearGradient id={`bi-handle-${uid}`} x1="26" y1="42" x2="48" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <filter id={`bi-sh-${uid}`} x="-16%" y="-16%" width="132%" height="132%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#E85555" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Soft pastel halo behind brush */}
        <circle cx="44" cy="44" r="34" fill={`url(#bi-glow-${uid})`} />

        {/* Gently Floating Tilted Plush Makeup Brush */}
        <g className="cartoon-anim-brush" filter={`url(#bi-sh-${uid})`}>
          <g transform="rotate(26 44 44)">
            {/* Sleek Tapered Handle */}
            <path
              d="M38.5 41H49.5L47.8 70.5C47.6 73 46 74.5 44 74.5C42 74.5 40.4 73 40.2 70.5L38.5 41Z"
              fill={`url(#bi-handle-${uid})`}
              stroke="#003D33"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M42 46L42.8 68" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.4" />

            {/* Glossy Ferrule Collar */}
            <rect
              x="37"
              y="32"
              width="14"
              height="10.5"
              rx="2.6"
              fill="#F2FBF7"
              stroke="#00897B"
              strokeWidth="1.3"
            />
            <path d="M39.5 36.5H48.5" stroke="#80CBC4" strokeWidth="1.4" strokeLinecap="round" />

            {/* Fluffy Rounded Bristle Head */}
            <path
              d="M35.5 32.5C31.5 22.5 35.8 11 44 11C52.2 11 56.5 22.5 52.5 32.5H35.5Z"
              fill={`url(#bi-tip-${uid})`}
              stroke="#C93B3B"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Bristle Sheen */}
            <path d="M40 16.5C39 21 39.2 25.5 40.5 29.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.58" />
            <path d="M44.5 15C44.5 19.8 44.5 24.8 44.8 29.5" stroke="#FFF0F0" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.5" />
          </g>
        </g>

        {/* Cosmetic Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M22 54L23.8 58L28 59.8L23.8 61.6L22 65.6L20.2 61.6L16 59.8L20.2 58L22 54Z" fill="#FF6B6B" />
          <path d="M68 18L69.4 21L72.4 22.4L69.4 23.8L68 26.8L66.6 23.8L63.6 22.4L66.6 21L68 18Z" fill="#00897B" />
        </g>
      </svg>
    </span>
  );
};

export const BeauticianCartoonIllustration = BeauticianPhotoCornerKit;
