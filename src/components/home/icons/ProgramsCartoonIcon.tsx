import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';

export interface CartoonIconProps {
  className?: string;
}

/**
 * programs-cartoon
 * Premium 2D animated cartoon education illustration featuring stacked
 * colourful textbooks, a gently opening violet open book with curved pages,
 * a floating graduation mortarboard cap, and twinkling educational sparkles.
 */
export const ProgramsCartoonIcon: React.FC<CartoonIconProps> = ({ className = '' }) => {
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
          <radialGradient id={`prog-blob-${uid}`} cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#E8F9F1" />
            <stop offset="70%" stopColor="#E8F9F1" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#F2FBF7" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id={`prog-cover-${uid}`} x1="16" y1="36" x2="96" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`prog-page-l-${uid}`} x1="20" y1="38" x2="58" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F2FBF7" />
            <stop offset="100%" stopColor="#B7DFD1" />
          </linearGradient>
          <linearGradient id={`prog-page-r-${uid}`} x1="56" y1="38" x2="94" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8F9F1" />
            <stop offset="30%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`prog-pink-book-${uid}`} x1="16" y1="68" x2="64" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`prog-blue-book-${uid}`} x1="14" y1="76" x2="66" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`prog-cap-top-${uid}`} x1="34" y1="12" x2="86" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`prog-cap-base-${uid}`} x1="44" y1="24" x2="76" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#004D40" />
            <stop offset="100%" stopColor="#003D33" />
          </linearGradient>
          <linearGradient id={`prog-bookmark-${uid}`} x1="72" y1="68" x2="82" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="100%" stopColor="#FF6B6B" />
          </linearGradient>
          <filter id={`prog-shadow-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#004D40" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* Soft organic tinted lavender cloud */}
        <path
          d="M17 56C14 34 31 15 56 14C81 13 98 29 97 53C96 76 80 92 56 93C31 94 20 77 17 56Z"
          fill={`url(#prog-blob-${uid})`}
        />

        {/* Soft floor contact shadow */}
        <ellipse cx="56" cy="91" rx="34" ry="5.5" fill="#00695C" fillOpacity="0.14" />

        {/* Stacked Textbooks Base */}
        <g filter={`url(#prog-shadow-${uid})`}>
          {/* Bottom Sky-Blue Book */}
          <path
            d="M19 79.5C19 76.5 21.5 74.5 24.5 75L58 83.5C60.5 84.1 62 86.2 61.8 88.8C61.6 91.2 59.4 92.8 57 92.2L22.5 84C20.2 83.4 19 81.8 19 79.5Z"
            fill={`url(#prog-blue-book-${uid})`}
            stroke="#1D4ED8"
            strokeWidth="1.2"
          />
          <path d="M23 78.5L56 86.5L56 89.2L23 81.2Z" fill="#E6F5F3" />

          {/* Middle Rose-Pink Book */}
          <path
            d="M18 71.5C18 68.5 20.6 66.5 23.6 67.2L60.5 76.2C63 76.8 64.5 79 64.2 81.5C63.9 83.9 61.6 85.4 59.2 84.8L21.5 76C19.3 75.5 18 73.8 18 71.5Z"
            fill={`url(#prog-pink-book-${uid})`}
            stroke="#C93B3B"
            strokeWidth="1.2"
          />
          <path d="M22.5 70.5L58.5 79L58.5 81.7L22.5 73.2Z" fill="#FFF0F0" />

          {/* Animated Open Violet Book */}
          <g className="cartoon-anim-book">
            {/* Hardcover Violet Binding */}
            <path
              d="M18 48.5C17.2 46.5 18.6 44.5 20.8 44.5L55 52.5L92.5 44C94.7 43.6 96.3 45.6 95.5 47.7L85.8 73.5C85.2 75 83.8 76.1 82.1 76.3L57.5 80.5C56.2 80.7 54.8 80.7 53.5 80.4L27.5 74.8C25.8 74.4 24.4 73.2 23.8 71.6L18 48.5Z"
              fill={`url(#prog-cover-${uid})`}
              stroke="#004D40"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Bookmark Ribbon */}
            <path
              d="M73 73L79.5 72.2L82 88.5L77.2 84.5L73.5 88.2L73 73Z"
              fill={`url(#prog-bookmark-${uid})`}
              stroke="#C93B3B"
              strokeWidth="1"
              strokeLinejoin="round"
            />

            {/* Curved Left Page Group */}
            <g className="cartoon-anim-page-left">
              <path
                d="M22.5 46.5C32 42 46 43.5 56 51.2V75.2C46.5 68.8 34.5 67.5 26 70.2L22.5 46.5Z"
                fill={`url(#prog-page-l-${uid})`}
                stroke="#80CBC4"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M28.5 51.5C35.5 49.5 43.5 50.5 50.5 54.5"
                stroke="#26A69A"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M29.8 57.2C36.8 55.2 44.5 56.2 50.8 60"
                stroke="#80CBC4"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M31.2 62.8C37.8 61.2 44.8 62.2 50.5 65.4"
                stroke="#80CBC4"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.7"
              />
            </g>

            {/* Curved Right Page Group */}
            <g className="cartoon-anim-page-right">
              <path
                d="M89.5 45.8C79.5 41.5 66 43.5 56 51.2V75.2C66 68.8 77.5 67.5 85.2 70.2L89.5 45.8Z"
                fill={`url(#prog-page-r-${uid})`}
                stroke="#80CBC4"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path
                d="M62 54.5C68.5 50.8 76.2 49.8 83 51.5"
                stroke="#00897B"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.6"
              />
              <path
                d="M62 60C68.2 56.5 75.5 55.5 81.8 57.2"
                stroke="#80CBC4"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d="M62 65.4C67.8 62.5 74.5 61.5 80.2 63"
                stroke="#80CBC4"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.7"
              />
            </g>

            {/* Center Spine Highlight */}
            <path d="M56 51.5V75.5" stroke="#00897B" strokeWidth="1.5" strokeOpacity="0.45" />
          </g>

          {/* Floating Graduation Cap perched on Book */}
          <g className="cartoon-anim-cap">
            {/* Skull Cap Base */}
            <path
              d="M45 27.5C45 25.5 73 25.5 73 27.5L71.5 39C71.2 41.8 65.5 44 59 44C52.5 44 46.8 41.8 46.5 39L45 27.5Z"
              fill={`url(#prog-cap-base-${uid})`}
              stroke="#0D594F"
              strokeWidth="1.2"
            />
            {/* Mortarboard Diamond */}
            <path
              d="M59 13.5L85.5 22.8C87.2 23.4 87.2 25.2 85.5 25.8L59 35.2L32.5 25.8C30.8 25.2 30.8 23.4 32.5 22.8L59 13.5Z"
              fill={`url(#prog-cap-top-${uid})`}
              stroke="#003D33"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Glossy Top Highlight */}
            <path
              d="M42 23.2L59 17.2L73 22.2"
              stroke="#E8F9F1"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeOpacity="0.55"
            />
            {/* Cap Center Button & Tassel */}
            <circle cx="59" cy="23.8" r="2.6" fill="#E8F9F1" stroke="#004D40" strokeWidth="1" />
            <path
              d="M60.5 24C67.5 24.8 73.5 27.2 75.5 31.8L76 41"
              stroke="#F59E0B"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <ellipse cx="76" cy="43" rx="2.7" ry="4" fill="#FBBF24" stroke="#D97706" strokeWidth="0.9" />
          </g>
        </g>

        {/* Educational Floating Sparkles & Burst Lines */}
        <g className="cartoon-anim-sparkle">
          <path d="M16 26L22 30" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M22 18L26 24.5" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M13 34.5L20 35" stroke="#00897B" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <g className="cartoon-anim-sparkle" style={{ animationDelay: '0.8s' }}>
          <path
            d="M93 20L94.8 24.2L99 26L94.8 27.8L93 32L91.2 27.8L87 26L91.2 24.2L93 20Z"
            fill="#F59E0B"
          />
          <circle cx="88" cy="14" r="2.2" fill="#00897B" />
        </g>
      </svg>
    </span>
  );
};
