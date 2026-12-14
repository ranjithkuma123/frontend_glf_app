import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

interface ArtworkProps {
  className?: string;
}

/**
 * Subtle floating science doodles (atom, flask, glowing bulb) for the Science Project hero banner.
 */
export const ScienceHeroAmbientDoodles: React.FC<ArtworkProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-block ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 180 120"
        className="w-full h-full overflow-visible"
        fill="none"
      >
        <defs>
          <radialGradient id={`sci-bulb-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE66D" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#FFB830" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFB830" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Orbiting atom */}
        <g transform="translate(36 28)">
          <g className="cartoon-anim-cap">
            <ellipse
              rx="16"
              ry="6.5"
              transform="rotate(28)"
              stroke="#E8F9F1"
              strokeOpacity="0.88"
              strokeWidth="1.5"
            />
            <ellipse
              rx="16"
              ry="6.5"
              transform="rotate(-28)"
              stroke="#FDE68A"
              strokeOpacity="0.82"
              strokeWidth="1.5"
            />
            <ellipse
              rx="16"
              ry="6.5"
              transform="rotate(88)"
              stroke="#80CBC4"
              strokeOpacity="0.72"
              strokeWidth="1.4"
            />
            <circle r="3.2" fill="#FFE66D" />
          </g>
        </g>

        {/* Subtle glowing flask */}
        <g transform="translate(22 76)">
          <g className="cartoon-anim-book">
            <path
              d="M8 2h8M10 2v8l-6.5 11.5A2.8 2.8 0 0 0 6 25.5h12a2.8 2.8 0 0 0 2.5-4L14 10V2"
              stroke="#E8F9F1"
              strokeOpacity="0.82"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.4 18.2h11.2l2.1 3.7a1.6 1.6 0 0 1-1.4 2.4H5.7a1.6 1.6 0 0 1-1.4-2.4l2.1-3.7Z"
              fill="#FF8585"
              fillOpacity="0.65"
            />
            <circle cx="11" cy="14" r="1.4" fill="#FFE66D" />
            <circle cx="14.5" cy="11.5" r="1.1" fill="#E8F9F1" />
          </g>
        </g>

        {/* Warm sparkles */}
        <g className="cartoon-anim-sparkle">
          <path
            d="M150 24l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5 2.5-5.5Z"
            fill="#FFE66D"
          />
          <circle cx="88" cy="18" r="2.2" fill="#CBE8DC" />
          <circle cx="122" cy="96" r="2" fill="#FFB3B3" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D Cartoon Microscope resting on colourful stacked science books with vibrant leaves.
 * Used on the right side of the "About the Program" card.
 */
export const ScienceAboutMicroscopeIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[106px] h-[94px]',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 132 116" className="w-full h-full" fill="none">
        <defs>
          <linearGradient id={`scope-body-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id={`scope-dark-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#172554" />
          </linearGradient>
          <linearGradient id={`book-purple-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#00897B" />
          </linearGradient>
          <linearGradient id={`book-pink-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#FF8585" />
          </linearGradient>
          <linearGradient id={`book-amber-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        {/* Soft pastel backdrop */}
        <ellipse cx="66" cy="96" rx="54" ry="11" fill="#E8F9F1" opacity="0.85" />
        <circle cx="64" cy="56" r="40" fill="#E8F9F1" opacity="0.7" />

        {/* Fresh leaves behind books */}
        <g className="cartoon-anim-book">
          <path
            d="M18 92c-9-7-12-20-6-30 9 6 14 16 12 28l-6 2Z"
            fill="#00796B"
          />
          <path
            d="M11 86c-6-4-9-11-6-18 6 4 10 10 9 17l-3 1Z"
            fill="#2DD4BF"
          />
          <path
            d="M104 72c12-9 16-24 9-36-11 7-17 18-14 33l5 3Z"
            fill="#22C55E"
          />
          <path
            d="M99 74c8-5 13-14 10-23-7 5-12 12-12 21l2 2Z"
            fill="#4ADE80"
          />
        </g>

        {/* Stacked colourful books on right */}
        <g transform="translate(62 66)">
          {/* Bottom purple book */}
          <rect x="2" y="22" width="58" height="12" rx="4" fill={`url(#book-purple-${uid})`} />
          <rect x="6" y="25" width="46" height="6" rx="2" fill="#E8F9F1" opacity="0.9" />
          <rect x="52" y="22" width="8" height="12" rx="3" fill="#004D40" />

          {/* Middle pink book */}
          <rect x="6" y="11" width="52" height="11" rx="4" fill={`url(#book-pink-${uid})`} />
          <rect x="10" y="14" width="40" height="5" rx="2" fill="#FFF0F0" opacity="0.9" />

          {/* Top amber book */}
          <rect x="10" y="0" width="46" height="11" rx="4" fill={`url(#book-amber-${uid})`} />
          <rect x="14" y="3" width="34" height="5" rx="2" fill="#FEF3C7" opacity="0.95" />
        </g>

        {/* Animated cartoon microscope */}
        <g className="cartoon-anim-cap">
          {/* Microscope curved arm */}
          <path
            d="M64 26c16 8 22 25 14 42-4 9-12 15-22 17"
            stroke={`url(#scope-body-${uid})`}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M64 26c14 7 19 22 12 37"
            stroke="#60A5FA"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Base */}
          <path
            d="M24 96h56c3 0 5-2 5-5v-2c0-5-4-9-9-9H32c-5 0-9 4-9 9v2c0 3 2 5 1 5Z"
            fill={`url(#scope-dark-${uid})`}
          />
          <rect x="30" y="88" width="44" height="4" rx="2" fill="#3B82F6" opacity="0.6" />

          {/* Stage plate */}
          <rect x="26" y="64" width="38" height="6" rx="3" fill="#1E293B" />
          <rect x="36" y="61" width="18" height="3" rx="1.5" fill="#93C5FD" />

          {/* Optical tube */}
          <g transform="rotate(26 54 38)">
            <rect
              x="47"
              y="14"
              width="16"
              height="36"
              rx="6"
              fill={`url(#scope-body-${uid})`}
            />
            <rect x="50" y="18" width="4" height="28" rx="2" fill="#93C5FD" opacity="0.65" />
            {/* Eyepiece */}
            <rect x="49" y="6" width="12" height="10" rx="3" fill="#1E3A8A" />
            <rect x="46.5" y="4" width="17" height="4.5" rx="2.2" fill="#0F172A" />
            {/* Objective lens */}
            <rect x="51" y="49" width="8" height="9" rx="2.5" fill="#334155" />
            <rect x="52.5" y="56" width="5" height="4" rx="1.5" fill="#60A5FA" />
          </g>

          {/* Focus dial */}
          <circle cx="71" cy="54" r="6.5" fill="#1E3A8A" />
          <circle cx="71" cy="54" r="3.5" fill="#93C5FD" />
        </g>

        {/* Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path
            d="M34 20l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z"
            fill="#FBBF24"
          />
          <circle cx="96" cy="24" r="2.5" fill="#26A69A" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Stage 01 — Explore: Cheerful student in white lab coat holding a magnifying glass inspecting a potted plant.
 */
export const ScienceStageExploreIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[104px] h-[88px]',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 132 108" className="w-full h-full" fill="none">
        <defs>
          <radialGradient id={`exp-bg-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D9F0EC" />
            <stop offset="100%" stopColor="#EDF8F6" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id={`exp-pot-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>

        <circle cx="72" cy="58" r="46" fill={`url(#exp-bg-${uid})`} />

        {/* Potted plant on left */}
        <g transform="translate(8 42)">
          <g className="cartoon-anim-book">
            <path d="M18 32V16" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
            <path d="M18 22c-10-1-15-8-13-15 8 1 13 6 13 15Z" fill="#22C55E" />
            <path d="M18 19c10-2 15-9 12-16-8 1-12 7-12 16Z" fill="#16A34A" />
            <path d="M18 13c-5-6-5-11 0-13 5 2 5 7 0 13Z" fill="#4ADE80" />
            {/* Pot */}
            <path d="M6 34h24l-3 22H9L6 34Z" fill={`url(#exp-pot-${uid})`} />
            <rect x="4" y="30" width="28" height="6" rx="3" fill="#FB923C" />
          </g>
        </g>

        {/* Young scientist in lab coat */}
        <g transform="translate(46 10)">
          {/* Lab coat torso */}
          <path
            d="M12 66c0-13 11-20 26-20s26 7 26 20v26H12V66Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          {/* Blue inner shirt & collar */}
          <path d="M31 46h14l-7 22-7-22Z" fill="#60A5FA" />
          <path d="M31 46l-7 9 10 4-3-13ZM45 46l7 9-10 4 3-13Z" fill="#E2E8F0" />
          {/* Neck */}
          <rect x="33" y="38" width="10" height="10" rx="4" fill="#F2B892" />
          {/* Head */}
          <circle cx="38" cy="26" r="16.5" fill="#F7C5A0" />
          {/* Hair */}
          <path
            d="M21 25c0-11 8-19 19-19 9 0 16 5 17 15-4-4-9-6-15-6-8 0-14 4-17 10h-4Z"
            fill="#003B31"
          />
          {/* Eyes & cheerful smile */}
          <circle cx="31.5" cy="25.5" r="2.2" fill="#003B31" />
          <circle cx="43.5" cy="25.5" r="2.2" fill="#003B31" />
          <circle cx="32.2" cy="24.8" r="0.7" fill="#FFFFFF" />
          <circle cx="44.2" cy="24.8" r="0.7" fill="#FFFFFF" />
          <circle cx="27" cy="29.5" r="2.4" fill="#FDA4AF" opacity="0.55" />
          <circle cx="48" cy="29.5" r="2.4" fill="#FDA4AF" opacity="0.55" />
          <path
            d="M33 32.5c2.2 2.4 6.8 2.4 9 0"
            stroke="#9A3412"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Raised hand holding magnifying glass */}
          <g className="cartoon-anim-cap">
            <path
              d="M16 64c-7-4-11-11-11-19"
              stroke="#FFFFFF"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle cx="5" cy="45" r="5" fill="#F7C5A0" />
            {/* Magnifying glass */}
            <line
              x1="4"
              y1="44"
              x2="-2"
              y2="54"
              stroke="#1E3A8A"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="10"
              cy="32"
              r="11"
              fill="#BAE6FD"
              fillOpacity="0.55"
              stroke="#1D4ED8"
              strokeWidth="3.2"
            />
            <path
              d="M6 27a6 6 0 0 1 6-2"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Sparkle */}
        <g className="cartoon-anim-sparkle">
          <path d="M114 20l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z" fill="#60A5FA" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Stage 02 — Innovate: Glowing golden lightbulb with orbiting violet gear and sparkles.
 */
export const ScienceStageInnovateIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[104px] h-[88px]',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 132 108" className="w-full h-full" fill="none">
        <defs>
          <radialGradient id={`inn-glow-${uid}`} cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#E8F9F1" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E8F9F1" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`inn-bulb-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id={`inn-gear-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>

        <circle cx="66" cy="54" r="48" fill={`url(#inn-glow-${uid})`} />

        {/* Radiant rays */}
        <g stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" className="cartoon-anim-sparkle">
          <line x1="56" y1="10" x2="56" y2="17" />
          <line x1="25" y1="24" x2="31" y2="29" />
          <line x1="18" y1="50" x2="25" y2="50" />
          <line x1="88" y1="20" x2="83" y2="25" />
        </g>

        {/* Glowing Lightbulb */}
        <g className="cartoon-anim-cap">
          <path
            d="M56 20c-14 0-24 10.5-24 24 0 9 5 16 11 21 2.2 2 3.5 4.8 3.5 7.8V76h19v-3.2c0-3 1.3-5.8 3.5-7.8 6-5 11-12 11-21 0-13.5-10-24-24-24Z"
            fill={`url(#inn-bulb-${uid})`}
          />
          {/* Inner glossy highlight */}
          <path
            d="M42 36c2-7 8-11 15-11"
            stroke="#FFFBEB"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Filament */}
          <path
            d="M49 58v-8c0-3 2-5 4-5s3 2 3 4 1 4 3 4 4-2 4-5v10"
            stroke="#B45309"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Screw base */}
          <rect x="45.5" y="75" width="21" height="5.5" rx="2.5" fill="#475569" />
          <rect x="47" y="81.5" width="18" height="5.5" rx="2.5" fill="#334155" />
          <path d="M50 88h12a5 5 0 0 1-12 0Z" fill="#1E293B" />
        </g>

        {/* Violet engineering gear */}
        <g transform="translate(94 64)">
          <g className="cartoon-anim-book">
            <path
              d="M-4-22h8l2 6a16 16 0 0 1 5 2l6-3 5 5-3 6a16 16 0 0 1 2 5l6 2v8l-6 2a16 16 0 0 1-2 5l3 6-5 5-6-3a16 16 0 0 1-5 2l-2 6h-8l-2-6a16 16 0 0 1-5-2l-6 3-5-5 3-6a16 16 0 0 1-2-5l-6-2v-8l6-2a16 16 0 0 1 2-5l-3-6 5-5 6 3a16 16 0 0 1 5-2l2-6Z"
              fill={`url(#inn-gear-${uid})`}
            />
            <circle r="8.5" fill="#F2FBF7" />
            <circle r="4" fill="#00796B" />
          </g>
        </g>

        {/* Sparkle stars */}
        <g className="cartoon-anim-sparkle">
          <path d="M104 24l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6Z" fill="#FBBF24" />
          <circle cx="24" cy="76" r="3" fill="#80CBC4" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Stage 03 — Create: Working renewable energy science model (wind turbine + solar-panel miniature house).
 */
export const ScienceStageCreateIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[104px] h-[88px]',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 132 108" className="w-full h-full" fill="none">
        <defs>
          <radialGradient id={`cre-bg-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF0F0" />
            <stop offset="100%" stopColor="#FFF5FC" stopOpacity="0.25" />
          </radialGradient>
          <linearGradient id={`cre-grass-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
        </defs>

        <circle cx="68" cy="54" r="46" fill={`url(#cre-bg-${uid})`} />

        {/* Project model board base */}
        <rect x="14" y="88" width="104" height="10" rx="5" fill="#1E293B" opacity="0.2" />
        <rect x="14" y="84" width="104" height="10" rx="5" fill="#475569" />
        <path
          d="M16 84c4-11 20-16 50-16s46 5 50 16H16Z"
          fill={`url(#cre-grass-${uid})`}
        />

        {/* Wind turbine */}
        <g transform="translate(46 42)">
          {/* Mast */}
          <path d="M-3.5 42L-1.5 0h3L3.5 42h-7Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
          {/* Blades */}
          <g className="cartoon-anim-cap">
            <path d="M0 0L-3-30c0-2 3-3 4-1L3 0H0Z" fill="#60A5FA" />
            <path d="M0 0L26 14c2 1 1 4-1 4L-2 3 0 0Z" fill="#3B82F6" />
            <path d="M0 0L-25 15c-2 1-3-2-1-4L-2-2 0 0Z" fill="#93C5FD" />
            <circle r="4.5" fill="#1D4ED8" />
            <circle r="2" fill="#FFFFFF" />
          </g>
        </g>

        {/* Solar-powered miniature house */}
        <g transform="translate(66 48)">
          <g className="cartoon-anim-book">
            {/* Walls */}
            <rect x="6" y="16" width="36" height="22" rx="2" fill="#FDE68A" />
            {/* Roof */}
            <path d="M2 18L24 0l22 18H2Z" fill="#EF4444" />
            {/* Solar panel on roof */}
            <path d="M18 6l12 9h-9L10 6h8Z" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1" />
            {/* Door & window */}
            <rect x="19" y="25" width="9" height="13" rx="1.5" fill="#B45309" />
            <rect x="10" y="22" width="6" height="6" rx="1" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1" />
            <rect x="31" y="22" width="6" height="6" rx="1" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1" />
          </g>
        </g>

        {/* Warm sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M104 24l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5 2.5-5Z" fill="#FBBF24" />
          <circle cx="88" cy="20" r="2.2" fill="#FF8585" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Stage 04 — Showcase: Tri-fold "SCIENCE PROJECT" exhibition display board with charts & golden award ribbon.
 */
export const ScienceStageShowcaseIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[108px] h-[88px]',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 136 108" className="w-full h-full" fill="none">
        <defs>
          <linearGradient id={`shw-board-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`shw-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Table / stand base */}
        <rect x="6" y="88" width="124" height="10" rx="5" fill="#00796B" opacity="0.22" />
        <rect x="8" y="85" width="120" height="8" rx="4" fill="#00695C" />

        {/* Fresh leaves on left */}
        <g className="cartoon-anim-book">
          <path d="M14 85c-7-6-8-16-2-24 6 5 9 13 7 23l-5 1Z" fill="#22C55E" />
          <path d="M22 85c-5-5-5-12-1-18 5 4 7 10 5 17l-4 1Z" fill="#4ADE80" />
        </g>

        {/* Tri-fold Exhibition Board */}
        <g transform="translate(22 14)">
          <rect
            x="0"
            y="0"
            width="88"
            height="71"
            rx="7"
            fill={`url(#shw-board-${uid})`}
          />
          {/* Header text bars */}
          <text
            x="44"
            y="14"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.5"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="0.5"
          >
            SCIENCE
          </text>
          <text
            x="44"
            y="23"
            textAnchor="middle"
            fill="#FDE68A"
            fontSize="7.5"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="0.6"
          >
            PROJECT
          </text>

          {/* Left chart panel */}
          <rect x="6" y="29" width="22" height="36" rx="3" fill="#FFFFFF" />
          <rect x="9" y="50" width="4" height="11" rx="1" fill="#3B82F6" />
          <rect x="15" y="44" width="4" height="17" rx="1" fill="#00897B" />
          <rect x="21" y="38" width="4" height="23" rx="1" fill="#FF6B6B" />
          <rect x="9" y="32" width="16" height="3" rx="1.5" fill="#CBD5E1" />

          {/* Center data panel */}
          <rect x="33" y="29" width="22" height="36" rx="3" fill="#FFFFFF" />
          <rect x="36" y="33" width="16" height="3" rx="1.5" fill="#00695C" />
          <rect x="36" y="39" width="13" height="2.5" rx="1" fill="#94A3B8" />
          <rect x="36" y="44" width="15" height="2.5" rx="1" fill="#94A3B8" />
          <rect x="36" y="50" width="16" height="11" rx="2" fill="#E0E7FF" />
          <path d="M38 58l4-4 3 2 5-5" stroke="#00695C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

          {/* Right pie/bar panel */}
          <rect x="60" y="29" width="22" height="36" rx="3" fill="#FFFFFF" />
          <circle cx="71" cy="42" r="7" fill="#FEF08A" />
          <path d="M71 42V35a7 7 0 0 1 7 7h-7Z" fill="#FF6B6B" />
          <path d="M71 42h7a7 7 0 0 1-5 6.7L71 42Z" fill="#3B82F6" />
          <rect x="64" y="54" width="14" height="2.5" rx="1" fill="#CBD5E1" />
          <rect x="64" y="59" width="10" height="2.5" rx="1" fill="#CBD5E1" />
        </g>

        {/* Golden Award Ribbon on bottom-right */}
        <g transform="translate(110 56)">
          <g className="cartoon-anim-cap">
            <path d="M-7 10l-4 20 8-5 4 6 2-21H-7Z" fill="#FF6B6B" />
            <path d="M7 10l4 20-8-5-4 6-2-21h10Z" fill="#F43F5E" />
            <circle r="14" fill={`url(#shw-gold-${uid})`} stroke="#FFFBEB" strokeWidth="2" />
            <circle r="9.5" fill="#F59E0B" />
            <path
              d="M0-5.5l1.7 3.4 3.8.6-2.7 2.6.6 3.7L0 3l-3.4 1.8.6-3.7-2.7-2.6 3.8-.6L0-5.5Z"
              fill="#FFFBEB"
            />
          </g>
        </g>
      </svg>
    </span>
  );
};

/**
 * Eligibility Card — Cheerful Indian boy & girl school students smiling with backpacks & thumbs up.
 */
export const ScienceEligibilityStudentsIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[144px] h-[94px]',
}) => {
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 168 106" className="w-full h-full" fill="none">
        {/* Soft lavender ground glow */}
        <ellipse cx="84" cy="96" rx="70" ry="9" fill="#E8F9F1" opacity="0.9" />

        {/* Boy Student (left) */}
        <g transform="translate(18 10)">
          <g className="cartoon-anim-book">
            {/* Backpack straps */}
            <rect x="10" y="54" width="38" height="30" rx="10" fill="#2563EB" />
            {/* Blue uniform shirt */}
            <path d="M13 58c0-9 7-14 16-14s16 5 16 14v28H13V58Z" fill="#93C5FD" />
            {/* Tie */}
            <path d="M27 45h4l1 17-3 4-3-4 1-17Z" fill="#1D4ED8" />
            {/* Straps front */}
            <rect x="16" y="48" width="4" height="32" rx="2" fill="#1E40AF" />
            <rect x="38" y="48" width="4" height="32" rx="2" fill="#1E40AF" />
            {/* Neck */}
            <rect x="25" y="38" width="8" height="8" rx="3" fill="#F2B892" />
            {/* Head */}
            <circle cx="29" cy="26" r="14.5" fill="#F7C5A0" />
            {/* Hair */}
            <path
              d="M14 25c0-10 7-17 16-17 8 0 14 5 14 15-4-4-9-5-15-5-6 0-11 3-13 7h-2Z"
              fill="#003B31"
            />
            {/* Eyes & happy smile */}
            <circle cx="23.5" cy="26" r="2" fill="#003B31" />
            <circle cx="34.5" cy="26" r="2" fill="#003B31" />
            <path d="M24.5 32c2 2.4 7 2.4 9 0" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" />
            {/* Thumbs up hand */}
            <circle cx="9" cy="64" r="5" fill="#F7C5A0" />
            <path d="M9 59v-5" stroke="#F7C5A0" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </g>

        {/* Girl Student (right) */}
        <g transform="translate(88 14)">
          <g className="cartoon-anim-cap">
            {/* Pigtails */}
            <circle cx="11" cy="30" r="7" fill="#003B31" />
            <circle cx="47" cy="30" r="7" fill="#003B31" />
            <circle cx="15" cy="28" r="2.2" fill="#FF6B6B" />
            <circle cx="43" cy="28" r="2.2" fill="#FF6B6B" />
            {/* Backpack */}
            <rect x="11" y="54" width="36" height="28" rx="10" fill="#FF6B6B" />
            {/* Uniform top */}
            <path d="M13 56c0-9 7-14 16-14s16 5 16 14v26H13V56Z" fill="#BAE6FD" />
            <path d="M27 44h4l1 16-3 3-3-3 1-16Z" fill="#2563EB" />
            {/* Straps */}
            <rect x="16" y="47" width="4" height="30" rx="2" fill="#E85555" />
            <rect x="38" y="47" width="4" height="30" rx="2" fill="#E85555" />
            {/* Neck & Head */}
            <rect x="25" y="36" width="8" height="8" rx="3" fill="#F2B892" />
            <circle cx="29" cy="25" r="14" fill="#F7C5A0" />
            {/* Hair bangs */}
            <path
              d="M15 24c0-9 6-16 14-16s14 7 14 16c-3-4-7-6-14-6s-11 2-14 6Z"
              fill="#003B31"
            />
            {/* Eyes & smile */}
            <circle cx="23.5" cy="25" r="2" fill="#003B31" />
            <circle cx="34.5" cy="25" r="2" fill="#003B31" />
            <circle cx="19.5" cy="28.5" r="2.1" fill="#FDA4AF" opacity="0.6" />
            <circle cx="38.5" cy="28.5" r="2.1" fill="#FDA4AF" opacity="0.6" />
            <path d="M24.5 31c2 2.4 7 2.4 9 0" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" />
            {/* Thumbs up hand */}
            <circle cx="49" cy="62" r="5" fill="#F7C5A0" />
            <path d="M49 57v-5" stroke="#F7C5A0" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </g>

        {/* Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M84 12l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z" fill="#FBBF24" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Registration CTA Card — Laptop with bright email envelope, soaring paper planes, stacked books & potted plant.
 */
export const ScienceEmailLaptopIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[126px] h-[106px]',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 148 124" className="w-full h-full" fill="none">
        <defs>
          <linearGradient id={`lap-screen-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id={`lap-env-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>
        </defs>

        {/* Soft pastel desk shadow */}
        <ellipse cx="74" cy="108" rx="62" ry="10" fill="#FFF0F0" opacity="0.9" />

        {/* Potted plant on left */}
        <g transform="translate(8 54)">
          <g className="cartoon-anim-book">
            <path d="M14 26c-8-4-11-12-7-20 7 3 11 10 9 19l-2 1Z" fill="#22C55E" />
            <path d="M16 24c0-9 5-16 12-18 2 8-2 15-10 19l-2-1Z" fill="#16A34A" />
            <path d="M15 26c-4-7-3-16 3-22 4 6 4 14-1 22h-2Z" fill="#4ADE80" />
            <path d="M6 26h18l-2.5 18H8.5L6 26Z" fill="#F97316" />
            <rect x="4" y="23" width="22" height="4.5" rx="2.2" fill="#FB923C" />
          </g>
        </g>

        {/* Laptop */}
        <g transform="translate(30 42)">
          {/* Screen lid */}
          <rect x="6" y="0" width="76" height="48" rx="7" fill="#1E293B" />
          <rect x="10" y="4" width="68" height="40" rx="4" fill={`url(#lap-screen-${uid})`} />
          {/* Envelope inside screen */}
          <rect x="24" y="13" width="40" height="24" rx="4" fill="#FFFFFF" />
          <path d="M24 16l20 12 20-12" stroke={`url(#lap-env-${uid})`} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M26 14h36l-18 11-18-11Z" fill={`url(#lap-env-${uid})`} />

          {/* Laptop keyboard base */}
          <path d="M0 48h88l6 10H-6l6-10Z" fill="#334155" />
          <rect x="34" y="51" width="20" height="3" rx="1.5" fill="#94A3B8" />
        </g>

        {/* Stacked small books on bottom-right */}
        <g transform="translate(86 94)">
          <rect x="0" y="9" width="44" height="8" rx="3" fill="#00695C" />
          <rect x="4" y="11" width="32" height="4" rx="1.5" fill="#E8F9F1" />
          <rect x="4" y="1" width="38" height="8" rx="3" fill="#FF6B6B" />
          <rect x="8" y="3" width="28" height="4" rx="1.5" fill="#FFF0F0" />
        </g>

        {/* Soaring paper planes */}
        <g className="cartoon-anim-cap">
          {/* Blue plane */}
          <path d="M84 18l28-8-14 22-4-8-10-6Z" fill="#60A5FA" />
          <path d="M112 10L94 24l4 8" fill="#2563EB" />
          {/* Coral/orange plane */}
          <path d="M98 42l26-6-12 19-4-7-10-6Z" fill="#FB923C" />
          <path d="M124 36l-16 12 4 7" fill="#EA580C" />
        </g>

        {/* Sparkle */}
        <g className="cartoon-anim-sparkle">
          <path d="M40 20l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z" fill="#FBBF24" />
        </g>
      </svg>
    </span>
  );
};
