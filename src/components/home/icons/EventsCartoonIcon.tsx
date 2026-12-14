import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';
import type { CartoonIconProps } from './ProgramsCartoonIcon.tsx';

/**
 * events-cartoon
 * Premium 2D animated cartoon calendar illustration with pink-magenta glossy
 * depth, rounded binding rings, animated date highlight with checkmark, a mini
 * violet announcement megaphone, and sparkling event accents.
 */
export const EventsCartoonIcon: React.FC<CartoonIconProps> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 112 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <radialGradient id={`ev-blob-${uid}`} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#FFD6EB" />
            <stop offset="72%" stopColor="#FFF0F0" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#FFF5FA" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id={`ev-header-${uid}`} x1="20" y1="20" x2="86" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="50%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`ev-side-${uid}`} x1="15" y1="30" x2="26" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E85555" />
            <stop offset="100%" stopColor="#A82626" />
          </linearGradient>
          <linearGradient id={`ev-body-${uid}`} x1="22" y1="36" x2="82" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="78%" stopColor="#FFF5FA" />
            <stop offset="100%" stopColor="#FBD5E7" />
          </linearGradient>
          <linearGradient id={`ev-ring-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF0F0" />
            <stop offset="50%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#C93B3B" />
          </linearGradient>
          <linearGradient id={`ev-mega-${uid}`} x1="60" y1="54" x2="96" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <filter id={`ev-shadow-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#E85555" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Soft tinted blush organic backdrop */}
        <path
          d="M17 55C16 32 34 15 58 14C81 13 96 30 95 54C94 77 77 92 54 92C31 92 18 77 17 55Z"
          fill={`url(#ev-blob-${uid})`}
        />

        {/* Floor shadow */}
        <ellipse cx="54" cy="90" rx="33" ry="5" fill="#E85555" fillOpacity="0.14" />

        {/* Animated Bouncing Calendar Assembly */}
        <g className="cartoon-anim-calendar" filter={`url(#ev-shadow-${uid})`}>
          {/* 3D Easel Back Stand */}
          <path
            d="M22 28L16 74.5C15.6 78.2 18 81.8 21.8 82.5L32 84.5L26 28H22Z"
            fill={`url(#ev-side-${uid})`}
          />

          {/* Rounded Calendar Card Body */}
          <rect
            x="22"
            y="22"
            width="62"
            height="62"
            rx="14"
            fill={`url(#ev-body-${uid})`}
            stroke="#FF6B6B"
            strokeWidth="1.6"
          />

          {/* Glossy Pink-Magenta Top Header */}
          <path
            d="M22 36C22 28.3 28.3 22 36 22H70C77.7 22 84 28.3 84 36V39.5H22V36Z"
            fill={`url(#ev-header-${uid})`}
          />
          {/* Specular Top Sheen */}
          <path
            d="M31 26.2H75"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />

          {/* Top Binding Rings */}
          <circle cx="38.5" cy="30" r="4.2" fill="#A82626" fillOpacity="0.38" />
          <rect
            x="35.5"
            y="14"
            width="6"
            height="16.5"
            rx="3"
            fill={`url(#ev-ring-${uid})`}
            stroke="#A82626"
            strokeWidth="1.2"
          />
          <circle cx="67.5" cy="30" r="4.2" fill="#A82626" fillOpacity="0.38" />
          <rect
            x="64.5"
            y="14"
            width="6"
            height="16.5"
            rx="3"
            fill={`url(#ev-ring-${uid})`}
            stroke="#A82626"
            strokeWidth="1.2"
          />

          {/* Calendar Date Grid Squares */}
          {/* Row 1 */}
          <rect x="30" y="45.5" width="9.5" height="8.5" rx="2.6" fill="#CBE8DC" />
          <rect x="42.5" y="45.5" width="9.5" height="8.5" rx="2.6" fill="#CBE8DC" />
          <rect x="55" y="45.5" width="9.5" height="8.5" rx="2.6" fill="#FFD6D6" />
          <rect x="67.5" y="45.5" width="9.5" height="8.5" rx="2.6" fill="#CBE8DC" />

          {/* Row 2 with Animated Highlighted Event Date */}
          <rect x="30" y="57" width="9.5" height="8.5" rx="2.6" fill="#FFD6D6" />
          <rect x="42.5" y="57" width="9.5" height="8.5" rx="2.6" fill="#CBE8DC" />
          <g className="cartoon-anim-date">
            <rect
              x="54"
              y="55.8"
              width="12"
              height="11"
              rx="3.2"
              fill="#FF6B6B"
              stroke="#C93B3B"
              strokeWidth="1"
            />
            <path
              d="M57.2 61.3L59.4 63.4L63.2 59.1"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <rect x="67.5" y="57" width="9.5" height="8.5" rx="2.6" fill="#CBE8DC" />

          {/* Row 3 */}
          <rect x="30" y="68.5" width="9.5" height="8.5" rx="2.6" fill="#CBE8DC" />
          <rect x="42.5" y="68.5" width="9.5" height="8.5" rx="2.6" fill="#FFD6D6" />
          <rect x="55" y="68.5" width="9.5" height="8.5" rx="2.6" fill="#CBE8DC" />

          {/* Mini Cute Violet Event Megaphone Accent */}
          <g transform="translate(59, 54)">
            {/* Handle */}
            <path
              d="M11 21L15 31.5C15.6 33 17.4 33.6 18.8 33C20.2 32.4 20.8 30.8 20.2 29.3L16.5 19.5Z"
              fill="#004D40"
            />
            {/* Cone */}
            <path
              d="M4.5 16.5C2.5 17.2 1.8 19.5 2.5 21.6L3.6 24.4C4.4 26.4 6.6 27.3 8.6 26.5L29 22.8L22.2 6.2L4.5 16.5Z"
              fill={`url(#ev-mega-${uid})`}
              stroke="#003D33"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Mouth Rim */}
            <ellipse
              cx="26.2"
              cy="14.5"
              rx="4.8"
              ry="9.2"
              transform="rotate(-22 26.2 14.5)"
              fill="#80CBC4"
              stroke="#004D40"
              strokeWidth="1.3"
            />
            <ellipse
              cx="26.2"
              cy="14.5"
              rx="2.3"
              ry="5"
              transform="rotate(-22 26.2 14.5)"
              fill="#004D40"
            />
          </g>
        </g>

        {/* Sparkling Event Confetti & Burst Rays */}
        <g className="cartoon-anim-confetti">
          <path d="M90 25L96 20" stroke="#FF6B6B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M92.5 32.5L100 30.5" stroke="#00897B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M87.5 18.5L90.5 12" stroke="#FF8585" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M18 19L19.6 22.8L23.4 24.4L19.6 26L18 29.8L16.4 26L12.6 24.4L16.4 22.8L18 19Z"
            fill="#FF6B6B"
          />
        </g>
      </svg>
    </span>
  );
};
