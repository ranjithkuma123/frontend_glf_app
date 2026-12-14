import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';
import type { CartoonIconProps } from './ProgramsCartoonIcon.tsx';

/**
 * updates-cartoon
 * Premium 2D animated cartoon notification bell with glossy blue-cyan shading,
 * metallic highlights, swinging motion, pulsing notification badge, notice card,
 * and brief decorative sound motion arcs.
 */
export const UpdatesCartoonIcon: React.FC<CartoonIconProps> = ({ className = '' }) => {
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
          <radialGradient id={`upd-blob-${uid}`} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#D6E9FF" />
            <stop offset="72%" stopColor="#E6F5F3" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#F4F9FF" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id={`upd-bell-${uid}`} x1="24" y1="18" x2="78" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="35%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id={`upd-bell-rim-${uid}`} x1="22" y1="62" x2="80" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <radialGradient id={`upd-clapper-${uid}`} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </radialGradient>
          <linearGradient id={`upd-badge-${uid}`} x1="62" y1="18" x2="84" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`upd-note-${uid}`} x1="58" y1="44" x2="96" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCEBFF" />
          </linearGradient>
          <filter id={`upd-shadow-${uid}`} x="-14%" y="-12%" width="128%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#2563EB" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Soft Sky-Blue Organic Backdrop */}
        <path
          d="M16 54C16 31 33 14 57 14C81 14 96 31 95 54C94 77 77 92 54 92C30 92 16 77 16 54Z"
          fill={`url(#upd-blob-${uid})`}
        />

        {/* Floor shadow */}
        <ellipse cx="52" cy="90" rx="31" ry="5" fill="#2563EB" fillOpacity="0.14" />

        {/* Mini Notice Sheet tucked right behind Bell */}
        <g filter={`url(#upd-shadow-${uid})`}>
          <rect
            x="61"
            y="48"
            width="31"
            height="34"
            rx="8"
            transform="rotate(7 76 65)"
            fill={`url(#upd-note-${uid})`}
            stroke="#93C5FD"
            strokeWidth="1.5"
          />
          <rect x="68" y="56" width="16" height="3.2" rx="1.6" transform="rotate(7 76 58)" fill="#00695C" opacity="0.65" />
          <rect x="67" y="63" width="18" height="3" rx="1.5" transform="rotate(7 76 64)" fill="#60A5FA" opacity="0.7" />
          <rect x="66" y="70" width="13" height="3" rx="1.5" transform="rotate(7 72 71)" fill="#93C5FD" />
        </g>

        {/* Decorative Motion Arcs (appear & fade during bell swing) */}
        <g className="cartoon-anim-arcs">
          <path
            d="M17 44C12.5 51.5 12.5 60.5 16.5 68"
            stroke="#06B6D4"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M23.5 47.5C20.5 52.8 20.5 59.2 23.2 64.5"
            stroke="#2563EB"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M22 25L27 30" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M29.5 18L32.5 24" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
        </g>

        {/* Swinging Notification Bell Group */}
        <g className="cartoon-anim-bell" filter={`url(#upd-shadow-${uid})`}>
          {/* Top Bell Loop */}
          <circle
            cx="50"
            cy="20.5"
            r="5.5"
            fill="#06B6D4"
            stroke="#1D4ED8"
            strokeWidth="1.5"
          />
          <circle cx="48.5" cy="19" r="1.8" fill="#E0F7FA" opacity="0.85" />

          {/* Animated Clapper Ball */}
          <g className="cartoon-anim-clapper">
            <circle
              cx="49.5"
              cy="75.5"
              r="7.2"
              fill={`url(#upd-clapper-${uid})`}
              stroke="#155E75"
              strokeWidth="1.2"
            />
            <circle cx="47.2" cy="73.2" r="2.2" fill="#FFFFFF" fillOpacity="0.65" />
          </g>

          {/* Glossy Bell Dome */}
          <path
            d="M50 23.5C36.8 23.5 29.5 33 27.6 46.5L25.5 59.5C24.8 63.2 22.5 65.5 20.2 67.2C18.5 68.5 19.2 71.8 21.8 72.6C35 76.5 65 76.5 78.2 72.6C80.8 71.8 81.5 68.5 79.8 67.2C77.5 65.5 75.2 63.2 74.5 59.5L72.4 46.5C70.5 33 63.2 23.5 50 23.5Z"
            fill={`url(#upd-bell-${uid})`}
            stroke="#1E40AF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Metallic Inner Rim Depth */}
          <ellipse
            cx="50"
            cy="70.5"
            rx="26.5"
            ry="5.2"
            fill={`url(#upd-bell-rim-${uid})`}
          />
          <ellipse cx="50" cy="71.2" rx="18" ry="2.8" fill="#172554" fillOpacity="0.55" />

          {/* Glossy Specular Curved Highlight on Left Dome */}
          <path
            d="M36 33.5C33.2 38.2 31.8 45.2 31 53.5"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeOpacity="0.52"
          />
          <circle cx="38.5" cy="29.5" r="2.3" fill="#FFFFFF" fillOpacity="0.72" />

          {/* Pulsing Notification Badge ("1") */}
          <g className="cartoon-anim-badge">
            <circle
              cx="73.5"
              cy="30"
              r="11.5"
              fill={`url(#upd-badge-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
            <path
              d="M71 27.2L73.8 25.2V35.2"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>
    </span>
  );
};
