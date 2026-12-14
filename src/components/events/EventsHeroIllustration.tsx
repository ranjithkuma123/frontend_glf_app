import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

export interface EventsHeroIllustrationProps {
  className?: string;
}

/**
 * Glossy 2D/3D-style animated vector illustration for the Events & Activities
 * hero banner featuring a tilted calendar with golden star highlight, gleaming
 * trophy cup, playful confetti ribbons, and shimmering sparkles.
 */
export const EventsHeroIllustration: React.FC<EventsHeroIllustrationProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`cartoon-icon-root pointer-events-none select-none inline-flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 184 136"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          {/* Ambient glow behind calendar and trophy */}
          <radialGradient id={`ev-glow-${uid}`} cx="54%" cy="54%" r="50%">
            <stop offset="0%" stopColor="#FF8585" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#4DB6AC" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00695C" stopOpacity="0" />
          </radialGradient>

          {/* Calendar body & 3D thickness gradients */}
          <linearGradient id={`cal-body-${uid}`} x1="20" y1="26" x2="112" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#E8F9F1" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`cal-side-${uid}`} x1="88" y1="30" x2="114" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10A37F" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`cal-top-${uid}`} x1="26" y1="26" x2="108" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="52%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#1B9887" />
          </linearGradient>
          <linearGradient id={`ring-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#B7DFD1" />
            <stop offset="100%" stopColor="#00796B" />
          </linearGradient>

          {/* Gold star & trophy gradients */}
          <linearGradient id={`gold-main-${uid}`} x1="116" y1="18" x2="168" y2="114" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="38%" stopColor="#FBBF24" />
            <stop offset="78%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`gold-rim-${uid}`} x1="120" y1="22" x2="164" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="55%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`trophy-base-${uid}`} x1="124" y1="96" x2="160" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#004D40" />
            <stop offset="65%" stopColor="#172B27" />
            <stop offset="100%" stopColor="#003B31" />
          </linearGradient>
          <linearGradient id={`star-grad-${uid}`} x1="48" y1="54" x2="88" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={`pink-ribbon-${uid}`} x1="16" y1="18" x2="40" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#FF6B6B" />
          </linearGradient>

          <filter id={`ev-shadow-${uid}`} x="-20%" y="-20%" width="140%" height="145%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#003B31" floodOpacity="0.34" />
          </filter>
        </defs>

        {/* Soft glowing radial backdrop */}
        <ellipse cx="96" cy="70" rx="78" ry="56" fill={`url(#ev-glow-${uid})`} />

        {/* Subtle ground contact shadow */}
        <ellipse cx="70" cy="119" rx="44" ry="8" fill="#172B27" fillOpacity="0.36" />
        <ellipse cx="142" cy="118" rx="28" ry="7" fill="#172B27" fillOpacity="0.4" />

        {/* Floating confetti & festive shapes on the left */}
        <g className="cartoon-anim-sparkle">
          <path
            d="M15 44 C 21 38, 25 46, 30 41"
            stroke="#FFC107"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="22"
            y="18"
            width="13"
            height="13"
            rx="3.5"
            transform="rotate(-24 22 18)"
            fill={`url(#pink-ribbon-${uid})`}
          />
          <rect
            x="8"
            y="62"
            width="11"
            height="8"
            rx="3"
            transform="rotate(22 8 62)"
            fill="#10A37F"
          />
          <circle cx="38" cy="14" r="3" fill="#FFC107" />
          <circle cx="10" cy="84" r="3.2" fill="#FF8585" />
          <path
            d="M170 22 L172.2 27.5 L178 29.5 L172.2 31.5 L170 37 L167.8 31.5 L162 29.5 L167.8 27.5 Z"
            fill="#FEF08A"
          />
          <path
            d="M104 10 L105.6 14 L109.6 15.5 L105.6 17 L104 21 L102.4 17 L98.4 15.5 L102.4 14 Z"
            fill="#FFFFFF"
            fillOpacity="0.92"
          />
        </g>

        {/* Glossy Tilted 3D Event Calendar */}
        <g className="cartoon-anim-calendar" filter={`url(#ev-shadow-${uid})`}>
          <g transform="rotate(-8 68 72)">
            {/* 3D Side & Bottom Bevel */}
            <rect
              x="29"
              y="28"
              width="82"
              height="86"
              rx="18"
              fill={`url(#cal-side-${uid})`}
            />

            {/* Main Crisp Calendar Card */}
            <rect
              x="23"
              y="25"
              width="82"
              height="85"
              rx="17"
              fill={`url(#cal-body-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />

            {/* Vibrant Magenta-Pink Calendar Top Header */}
            <path
              d="M23 42 C23 32.6 30.6 25 40 25 H88 C97.4 25 105 32.6 105 42 V49 H23 V42 Z"
              fill={`url(#cal-top-${uid})`}
            />
            {/* Gloss reflection on top header */}
            <path
              d="M32 30 H96 C99 30 101 32 101 34.5 C80 32.5 52 33 32 35 Z"
              fill="#FFFFFF"
              fillOpacity="0.32"
            />

            {/* 3 Metallic Binder Rings */}
            {[40, 64, 88].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="34" r="4" fill="#831843" fillOpacity="0.38" />
                <rect
                  x={cx - 3.6}
                  y="14"
                  width="7.2"
                  height="21"
                  rx="3.6"
                  fill={`url(#ring-${uid})`}
                  stroke="#004D40"
                  strokeOpacity="0.24"
                  strokeWidth="0.9"
                />
              </g>
            ))}

            {/* Subtle Calendar Grid Tiles */}
            {[0, 1, 2].map((row) =>
              [0, 1, 2, 3].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={32 + col * 17.5}
                  y={56 + row * 15.5}
                  width="13"
                  height="11.5"
                  rx="3.5"
                  fill={row === 0 && col === 3 ? '#FDE68A' : '#F2FBF7'}
                  fillOpacity={row === 1 && (col === 1 || col === 2) ? '0.45' : '0.88'}
                />
              )),
            )}

            {/* Gleaming 3D Golden Star Emblem in Calendar Center */}
            <path
              d="M64 55 L69.8 66.2 L82.2 68.1 L73.2 76.9 L75.3 89.2 L64 83.4 L52.7 89.2 L54.8 76.9 L45.8 68.1 L58.2 66.2 Z"
              fill={`url(#star-grad-${uid})`}
              stroke="#FFFBEB"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Star Inner Gloss */}
            <path
              d="M64 59.5 L67.6 67 L75.5 68.2 L69.8 73.7 L64 71.5 Z"
              fill="#FFFFFF"
              fillOpacity="0.38"
            />
          </g>
        </g>

        {/* Gleaming Golden Trophy Cup on the Right */}
        <g className="cartoon-anim-cap" filter={`url(#ev-shadow-${uid})`}>
          {/* Left & Right Curved Trophy Handles */}
          <path
            d="M123 36 C110 37, 108 55, 118 64 C122 67, 126 67, 129 65"
            stroke={`url(#gold-main-${uid})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M161 36 C174 37, 176 55, 166 64 C162 67, 158 67, 155 65"
            stroke={`url(#gold-main-${uid})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Trophy Cup Bowl */}
          <path
            d="M120 26 H164 L160 58 C158.5 71, 151 80, 142 80 C133 80, 125.5 71, 124 58 L120 26 Z"
            fill={`url(#gold-main-${uid})`}
            stroke="#FFFBEB"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />

          {/* Cup Top Rim Ellipse */}
          <ellipse cx="142" cy="26" rx="22" ry="5.5" fill={`url(#gold-rim-${uid})`} />
          <ellipse cx="142" cy="26" rx="17" ry="3.2" fill="#B45309" fillOpacity="0.45" />

          {/* Vertical Specular Shine on Cup */}
          <path
            d="M128 34 L131 62 C132 69, 136 74, 140 75 C135 72, 133 65, 133 57 L133 34 Z"
            fill="#FFFFFF"
            fillOpacity="0.46"
          />

          {/* Trophy Stem & Collar */}
          <rect x="137" y="79" width="10" height="16" rx="3" fill={`url(#gold-main-${uid})`} />
          <ellipse cx="142" cy="95" rx="15" ry="4.5" fill="#F59E0B" />
          <ellipse cx="142" cy="94" rx="12" ry="2.8" fill="#FEF08A" />

          {/* Deep Indigo Pedestal Base */}
          <path
            d="M123 97 H161 L165 114 C165 116.5, 163 118, 160 118 H124 C121 118, 119 116.5, 119 114 L123 97 Z"
            fill={`url(#trophy-base-${uid})`}
            stroke="#00695C"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Gold Plaque on Base */}
          <rect x="132" y="103" width="20" height="8" rx="2.5" fill="#FBBF24" />
          <rect x="134.5" y="105.5" width="15" height="3" rx="1.5" fill="#FFFBEB" fillOpacity="0.65" />
        </g>
      </svg>
    </span>
  );
};
