import React, { useId } from 'react';
import type { HomeHeroSlideKey } from './heroCarouselLogic.ts';

export interface HeroSlideIllustrationProps {
  slideKey: HomeHeroSlideKey;
  className?: string;
}

/**
 * Cohesive, transparent 2D vector illustrations crafted for the three
 * Give Laurels Foundation Home hero carousel slides (Mission, Vision,
 * Core Focus Areas). Renders crisply at any DPI over Deep Teal gradients
 * without opaque rectangular sticker edges or network flicker.
 */
export const HeroSlideIllustration: React.FC<HeroSlideIllustrationProps> = ({
  slideKey,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');

  if (slideKey === 'mission') {
    return (
      <svg
        viewBox="0 0 180 144"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <radialGradient id={`m-glow-${uid}`} cx="50%" cy="56%" r="50%">
            <stop offset="0%" stopColor="#FFC107" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10A37F" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`m-cap-${uid}`} x1="34" y1="16" x2="144" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B5B8C" />
            <stop offset="55%" stopColor="#263E66" />
            <stop offset="100%" stopColor="#1A2C4A" />
          </linearGradient>
          <linearGradient id={`m-book-top-${uid}`} x1="42" y1="68" x2="136" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD54F" />
            <stop offset="55%" stopColor="#FFC107" />
            <stop offset="100%" stopColor="#E69A16" />
          </linearGradient>
          <linearGradient id={`m-book-bot-${uid}`} x1="34" y1="90" x2="144" y2="124" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9B72F2" />
            <stop offset="55%" stopColor="#7C4DFF" />
            <stop offset="100%" stopColor="#5B2EC4" />
          </linearGradient>
          <linearGradient id={`m-leaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A7F370" />
            <stop offset="100%" stopColor="#22A74A" />
          </linearGradient>
        </defs>

        {/* Soft ambient halo + ground shadow */}
        <ellipse cx="90" cy="80" rx="74" ry="52" fill={`url(#m-glow-${uid})`} />
        <ellipse cx="90" cy="126" rx="64" ry="10" fill="#00352C" fillOpacity="0.44" />

        {/* Left & Right Laurel Leaves */}
        <g>
          <path d="M36 114 C 18 106, 16 88, 22 76 C 34 84, 42 98, 42 114 Z" fill={`url(#m-leaf-${uid})`} />
          <path d="M36 114 C 14 116, 10 102, 12 94 C 24 94, 34 102, 39 114 Z" fill="#4ADE80" />
          <path d="M144 114 C 162 106, 164 88, 158 76 C 146 84, 138 98, 138 114 Z" fill={`url(#m-leaf-${uid})`} />
          <path d="M144 114 C 166 116, 170 102, 168 94 C 156 94, 146 102, 141 114 Z" fill="#4ADE80" />
        </g>

        {/* Bottom Book (Violet Cover + Crisp Cream Pages) */}
        <g>
          <path
            d="M36 96 L104 82 L144 98 L144 114 L92 128 L36 112 Z"
            fill={`url(#m-book-bot-${uid})`}
          />
          <path
            d="M92 114 L140 101 L140 112 L92 125 Z"
            fill="#F7F4FF"
          />
          <path d="M95 117 L138 105" stroke="#D7CCF5" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M95 121 L138 109" stroke="#D7CCF5" strokeWidth="1.4" strokeLinecap="round" />
          {/* Spine highlight */}
          <path
            d="M36 96 L92 112 L92 128 L36 112 Z"
            fill="#6A3CE0"
            fillOpacity="0.65"
          />
          <path d="M44 101 L86 113" stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
        </g>

        {/* Top Book (Golden Yellow Cover + Cream Pages) */}
        <g>
          <path
            d="M44 74 L106 62 L138 76 L138 91 L92 103 L44 89 Z"
            fill={`url(#m-book-top-${uid})`}
          />
          <path
            d="M92 90 L134 79 L134 89 L92 100 Z"
            fill="#FFFDF5"
          />
          <path d="M95 93 L132 83" stroke="#EED9A4" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M95 97 L132 87" stroke="#EED9A4" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M44 74 L92 88 L92 103 L44 89 Z"
            fill="#D98B0A"
            fillOpacity="0.55"
          />
          <path d="M51 79 L86 89" stroke="#FFF3C4" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
        </g>

        {/* Graduation Cap Resting on Top */}
        <g className="event-anim-float-soft">
          {/* Skullcap Base */}
          <path
            d="M64 49 L116 49 L116 66 C 116 73, 104 77, 90 77 C 76 77, 64 73, 64 66 Z"
            fill="#1D3354"
          />
          <path
            d="M64 63 C 76 69, 104 69, 116 63"
            stroke="#3B5B8C"
            strokeWidth="2"
            strokeOpacity="0.7"
          />
          {/* Mortarboard Diamond */}
          <path
            d="M90 19 L144 41 L90 61 L36 41 Z"
            fill={`url(#m-cap-${uid})`}
            stroke="#5C7FB3"
            strokeWidth="1.2"
          />
          {/* Glossy Edge */}
          <path
            d="M42 41 L90 23 L138 41"
            stroke="#93C5FD"
            strokeWidth="1.3"
            strokeOpacity="0.45"
          />
          {/* Button + Golden Tassel */}
          <circle cx="90" cy="40" r="3.5" fill="#FFC107" />
          <path
            d="M90 40 C 75 44, 62 50, 56 62 L56 80"
            stroke="#FFC107"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M52 78 L60 78 L62 90 C 58 92, 54 92, 50 90 Z"
            fill="#FFD54F"
            stroke="#E69A16"
            strokeWidth="1"
          />
        </g>

        {/* Subtle Sparkles */}
        <path d="M148 26 L150 31 L155 33 L150 35 L148 40 L146 35 L141 33 L146 31 Z" fill="#FFE082" />
        <circle cx="32" cy="54" r="2.5" fill="#A7F3D0" fillOpacity="0.85" />
      </svg>
    );
  }

  if (slideKey === 'vision') {
    return (
      <svg
        viewBox="0 0 180 144"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <radialGradient id={`v-sun-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="55%" stopColor="#FFC107" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
          <radialGradient id={`v-halo-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFC107" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFC107" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`v-peak-main-${uid}`} x1="90" y1="42" x2="90" y2="124" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0C4A6E" />
          </linearGradient>
          <linearGradient id={`v-peak-shade-${uid}`} x1="90" y1="42" x2="146" y2="124" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0369A1" />
            <stop offset="100%" stopColor="#082F49" />
          </linearGradient>
          <linearGradient id={`v-flag-${uid}`} x1="94" y1="18" x2="132" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF5252" />
            <stop offset="100%" stopColor="#D32F2F" />
          </linearGradient>
        </defs>

        {/* Sun Halo & Rising Golden Sun */}
        <circle cx="72" cy="60" r="46" fill={`url(#v-halo-${uid})`} />
        <circle cx="72" cy="60" r="24" fill={`url(#v-sun-${uid})`} />

        {/* Soft Fluffy Clouds */}
        <g fill="#E8F9F1" fillOpacity="0.94">
          <path d="M24 72 H58 C62 72 65 69 65 65 C65 61 61.5 58 57.5 58 C56 52 50.5 48 44 48 C37.5 48 32.5 52.5 31.5 58.5 C26.5 59 22 62.5 22 67 C22 70 23 72 24 72 Z" />
          <path d="M126 66 H156 C159 66 161 63.8 161 61 C161 58.2 158.6 56 155.8 56 C154.5 51.5 150.2 48.5 145.2 48.5 C140.5 48.5 136.5 51.5 135.4 56 C131.5 56.5 128.5 59.3 128.5 62.8 C128.5 64.8 127.5 66 126 66 Z" />
        </g>

        {/* Ground Shadow */}
        <ellipse cx="92" cy="126" rx="70" ry="8" fill="#00352C" fillOpacity="0.42" />

        {/* Left Secondary Peak */}
        <path d="M18 124 L52 74 L84 124 Z" fill="#0EA5E9" />
        <path d="M52 74 L84 124 L60 124 Z" fill="#0369A1" />
        <path d="M52 74 L43 88 L49 86 L53 91 L58 86 L62 89 Z" fill="#F0F9FF" />

        {/* Right Secondary Peak */}
        <path d="M104 124 L134 78 L164 124 Z" fill="#0284C7" />
        <path d="M134 78 L164 124 L142 124 Z" fill="#075985" />
        <path d="M134 78 L126 91 L131 89 L135 94 L139 89 L143 91 Z" fill="#E0F2FE" />

        {/* Center Main Summit Peak */}
        <path d="M40 124 L92 42 L144 124 Z" fill={`url(#v-peak-main-${uid})`} />
        <path d="M92 42 L144 124 L106 124 Z" fill={`url(#v-peak-shade-${uid})`} />
        {/* Snow Cap */}
        <path
          d="M92 42 L73 72 L81 67 L88 76 L96 68 L104 75 L111 72 Z"
          fill="#FFFFFF"
        />
        <path
          d="M92 42 L96 68 L104 75 L111 72 Z"
          fill="#DCEEFF"
        />

        {/* Summit Flag Pole & Vibrant Fluttering Red Flag */}
        <g className="event-anim-float-soft">
          <rect x="90" y="16" width="3.6" height="30" rx="1.8" fill="#FFFFFF" />
          <circle cx="91.8" cy="15.5" r="2.6" fill="#FFC107" />
          <path
            d="M93.5 18 C 106 15, 118 22, 130 18 L126 27.5 L130 36 C 118 39, 106 33, 93.5 36 Z"
            fill={`url(#v-flag-${uid})`}
          />
          <path
            d="M95 21 C 106 19, 116 24, 125 22"
            stroke="#FFCDD2"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </g>

        {/* Sparkle Stars */}
        <path d="M144 26 L146 30 L150 32 L146 34 L144 38 L142 34 L138 32 L142 30 Z" fill="#FFE082" />
        <circle cx="34" cy="36" r="2.2" fill="#FFF8E1" fillOpacity="0.9" />
      </svg>
    );
  }

  // Slide 3: Our Core Focus Areas — Target + Golden Arrow + Vibrant Community Figures
  return (
    <svg
      viewBox="0 0 180 144"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={`f-glow-${uid}`} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FFC107" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#10A37F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`f-person-left-${uid}`} x1="42" y1="84" x2="72" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id={`f-person-mid-${uid}`} x1="72" y1="80" x2="108" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE082" />
          <stop offset="55%" stopColor="#FFC107" />
          <stop offset="100%" stopColor="#E69A16" />
        </linearGradient>
        <linearGradient id={`f-person-right-${uid}`} x1="108" y1="84" x2="138" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      {/* Halo + Ground Shadow */}
      <ellipse cx="90" cy="76" rx="72" ry="52" fill={`url(#f-glow-${uid})`} />
      <ellipse cx="90" cy="127" rx="58" ry="8" fill="#00352C" fillOpacity="0.44" />

      {/* Golden Achievement Rays */}
      <g stroke="#FFC107" strokeWidth="3.5" strokeLinecap="round">
        <path d="M24 72 L36 77" />
        <path d="M22 92 L35 90" />
        <path d="M156 72 L144 77" />
        <path d="M158 92 L145 90" />
      </g>

      {/* Target Bullseye + Golden Arrow */}
      <g className="event-anim-float-soft">
        <circle cx="88" cy="56" r="33" fill="#FFFFFF" />
        <circle cx="88" cy="56" r="29" fill="#EF4444" />
        <circle cx="88" cy="56" r="21" fill="#FFFFFF" />
        <circle cx="88" cy="56" r="13.5" fill="#EF4444" />
        <circle cx="88" cy="56" r="6.5" fill="#FFFFFF" />
        <circle cx="88" cy="56" r="3.4" fill="#DC2626" />

        {/* Golden Arrow Striking Bullseye */}
        <path
          d="M89 55 L125 22"
          stroke="#FFC107"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Arrow Fletching */}
        <path d="M114 23 L126 14 L125 24 Z" fill="#FFE082" />
        <path d="M124 23 L135 23 L125 32 Z" fill="#F59E0B" />
        {/* Arrowhead */}
        <path d="M86 58 L95 55 L90 48 Z" fill="#FFD54F" />
      </g>

      {/* Community Empowerment Figures (Left Blue, Right Purple, Center Golden) */}
      <g>
        {/* Left Person (Blue) */}
        <circle cx="56" cy="88" r="11" fill={`url(#f-person-left-${uid})`} stroke="#FFFFFF" strokeWidth="2.4" />
        <path
          d="M38 122 C 38 107, 45 100, 56 100 C 67 100, 74 107, 74 122 C 74 124, 72 126, 70 126 H42 C40 126, 38 124, 38 122 Z"
          fill={`url(#f-person-left-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2.4"
        />

        {/* Right Person (Violet) */}
        <circle cx="124" cy="88" r="11" fill={`url(#f-person-right-${uid})`} stroke="#FFFFFF" strokeWidth="2.4" />
        <path
          d="M106 122 C 106 107, 113 100, 124 100 C 135 100, 142 107, 142 122 C 142 124, 140 126, 138 126 H110 C108 126, 106 124, 106 122 Z"
          fill={`url(#f-person-right-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2.4"
        />

        {/* Center Person (Golden Yellow — Foreground Focal) */}
        <circle cx="90" cy="84" r="12.5" fill={`url(#f-person-mid-${uid})`} stroke="#FFFFFF" strokeWidth="2.6" />
        <path
          d="M68 124 C 68 106, 77 98, 90 98 C 103 98, 112 106, 112 124 C 112 126.5, 110 128, 107.5 128 H72.5 C70 128, 68 126.5, 68 124 Z"
          fill={`url(#f-person-mid-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2.6"
        />
      </g>

      {/* Top Sparkle */}
      <path d="M40 24 L42 28 L46 30 L42 32 L40 36 L38 32 L34 30 L38 28 Z" fill="#FFE082" />
    </svg>
  );
};
