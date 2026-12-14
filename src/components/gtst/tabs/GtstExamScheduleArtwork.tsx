import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * 2D animated cartoon Calendar & Analog Clock illustration for the
 * GTST+ Exam Schedule hero banner (left side).
 * Uses GPU-composited transforms and pauses automatically when off-screen
 * or when prefers-reduced-motion is enabled.
 */
export const GtstExamScheduleHeroCalendarClockIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-16 h-14' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      className={`pointer-events-none inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 112 96"
        className="w-full h-full overflow-visible drop-shadow-[0_10px_18px_rgba(0,77,64,0.34)]"
        fill="none"
      >
        <defs>
          <linearGradient id={`es-cal-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF71C8" />
            <stop offset="55%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#00796B" />
          </linearGradient>
          <linearGradient id={`es-cal-body-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F2FBF7" />
          </linearGradient>
          <linearGradient id={`es-cal-shadow-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B7DFD1" />
            <stop offset="100%" stopColor="#26A69A" />
          </linearGradient>
          <linearGradient id={`es-clock-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B7DFD1" />
            <stop offset="50%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#108273" />
          </linearGradient>
          <linearGradient id={`es-clock-face-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
        </defs>

        {/* Ambient floating sparkles */}
        <g className="cartoon-anim-sparkle">
          <path
            d="M12 22 L14 17 L16 22 L21 24 L16 26 L14 31 L12 26 L7 24 Z"
            fill="#FDE047"
          />
          <circle cx="96" cy="18" r="2.6" fill="#FFFFFF" opacity="0.88" />
          <circle cx="22" cy="79" r="2.2" fill="#80CBC4" opacity="0.82" />
        </g>

        {/* Tilted 3D Desk Calendar */}
        <g className="cartoon-anim-book">
          {/* Calendar base shadow */}
          <ellipse cx="52" cy="85" rx="34" ry="5.5" fill="#0B5B50" opacity="0.28" />

          {/* Back calendar board */}
          <path
            d="M23 20 C23 15.5 26.8 12 31.2 12 L72 12 C76.5 12 80.2 15.3 80.9 19.7 L87 68 C87.7 73 83.8 77.5 78.7 77.5 L29.5 77.5 C24.6 77.5 20.8 73.3 21.3 68.4 Z"
            fill={`url(#es-cal-shadow-${uid})`}
          />

          {/* Front calendar page */}
          <path
            d="M18 22 C18 17.6 21.6 14 26 14 L67 14 C71.5 14 75.2 17.3 75.9 21.7 L82 67 C82.7 72 78.8 76.5 73.7 76.5 L24.5 76.5 C19.6 76.5 15.8 72.3 16.3 67.4 Z"
            fill={`url(#es-cal-body-${uid})`}
          />

          {/* Top vibrant magenta-violet header strip */}
          <path
            d="M18 22 C18 17.6 21.6 14 26 14 L67 14 C71.5 14 75.2 17.3 75.9 21.7 L77.5 32 L17.3 32 Z"
            fill={`url(#es-cal-top-${uid})`}
          />

          {/* Spiral binder rings */}
          <rect x="27" y="7" width="5.5" height="14" rx="2.75" fill="#F5FBF8" stroke="#1AA996" strokeWidth="1.5" />
          <rect x="44" y="7" width="5.5" height="14" rx="2.75" fill="#F5FBF8" stroke="#1AA996" strokeWidth="1.5" />
          <rect x="61" y="7" width="5.5" height="14" rx="2.75" fill="#F5FBF8" stroke="#1AA996" strokeWidth="1.5" />

          {/* Calendar date tiles + checkmarks */}
          <g>
            {/* Row 1 */}
            <rect x="24" y="38" width="11" height="9" rx="2.5" fill="#D1EDE1" />
            <path d="M26.8 42.5 L28.8 44.5 L32.6 40.3" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

            <rect x="39" y="38" width="11" height="9" rx="2.5" fill="#D1EDE1" />
            <path d="M41.8 42.5 L43.8 44.5 L47.6 40.3" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

            <rect x="54" y="38" width="11" height="9" rx="2.5" fill="#FFF0F0" />
            <path d="M56.8 42.5 L58.8 44.5 L62.6 40.3" stroke="#E85555" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

            {/* Row 2 */}
            <rect x="25.5" y="51" width="11" height="9" rx="2.5" fill="#D1EDE1" />
            <path d="M28.3 55.5 L30.3 57.5 L34.1 53.3" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

            <rect x="40.5" y="51" width="11" height="9" rx="2.5" fill="#DCFCE7" />
            <path d="M43.3 55.5 L45.3 57.5 L49.1 53.3" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

            <rect x="55.5" y="51" width="11" height="9" rx="2.5" fill="#D1EDE1" />
            <rect x="27" y="64" width="11" height="7" rx="2.2" fill="#E8F9F1" />
            <rect x="42" y="64" width="11" height="7" rx="2.2" fill="#E8F9F1" />
          </g>
        </g>

        {/* Overlapping Circular Analog Clock */}
        <g className="cartoon-anim-cap">
          <circle cx="80" cy="64" r="22" fill={`url(#es-clock-rim-${uid})`} />
          <circle cx="80" cy="64" r="17.5" fill={`url(#es-clock-face-${uid})`} />
          <circle cx="80" cy="64" r="15.5" stroke="#B7DFD1" strokeWidth="1" />

          {/* Clock hour ticks */}
          <line x1="80" y1="49.5" x2="80" y2="52" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="80" y1="76" x2="80" y2="78.5" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="65.5" y1="64" x2="68" y2="64" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="92" y1="64" x2="94.5" y2="64" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" />

          {/* Clock hands */}
          <line x1="80" y1="64" x2="80" y2="54.5" stroke="#004D40" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="80" y1="64" x2="88" y2="67.5" stroke="#FF6B6B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="80" cy="64" r="2.6" fill="#004D40" />
        </g>
      </svg>
    </span>
  );
};
