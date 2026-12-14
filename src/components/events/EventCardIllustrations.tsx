import React, { useId } from 'react';
import type { ProgramIconKey } from '../../types/foundation.ts';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

export interface EventCardIllustrationProps {
  iconKey: ProgramIconKey;
  className?: string;
}

/**
 * Lightweight, colourful 2D animated vector illustrations for each of the six
 * Give Laurels Foundation Events & Activities cards:
 * - gtst: Graduation cap, golden trophy, certificate scroll & stacked books
 * - beautician: Beauty mirror/palette, floral bloom & gently floating makeup brush
 * - rangavallika: Rotating colourful Rangoli lotus petals & glowing traditional diya
 * - teachers: Stacked textbooks, graduation cap & glowing learning spark
 * - science: Bubbling Erlenmeyer flask, orbiting atom rings & experiment spark
 * - fashion: Studio mannequin dress, tailor scissors & fabric accent
 *
 * Uses selective GPU-composited CSS animations paused automatically off-viewport
 * and disabled under `prefers-reduced-motion: reduce`.
 */
export const EventCardIllustration: React.FC<EventCardIllustrationProps> = ({
  iconKey,
  className = 'w-12 h-12 sm:w-14 sm:h-14',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`cartoon-icon-root pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${className}`}
    >
      {iconKey === 'gtst' && <GtstEventIcon uid={uid} />}
      {iconKey === 'beautician' && <BeauticianEventIcon uid={uid} />}
      {iconKey === 'rangavallika' && <RangavallikaEventIcon uid={uid} />}
      {iconKey === 'teachers' && <TeachersEventIcon uid={uid} />}
      {iconKey === 'science' && <ScienceEventIcon uid={uid} />}
      {iconKey === 'fashion' && <FashionEventIcon uid={uid} />}
    </span>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. GTST+ 2026: Graduation Cap, Golden Trophy, Certificate & Stacked Books  */
/* -------------------------------------------------------------------------- */
const GtstEventIcon: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 64 64" fill="none" className="w-full h-full overflow-visible">
    <defs>
      <radialGradient id={`gtst-bg-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF8E1" />
        <stop offset="100%" stopColor="#E8F5F1" />
      </radialGradient>
      <linearGradient id={`gtst-gold-${uid}`} x1="18" y1="10" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE082" />
        <stop offset="55%" stopColor="#FFC107" />
        <stop offset="100%" stopColor="#E09100" />
      </linearGradient>
      <linearGradient id={`gtst-teal-${uid}`} x1="8" y1="36" x2="54" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#10A37F" />
        <stop offset="100%" stopColor="#00695C" />
      </linearGradient>
    </defs>

    {/* Soft mint/cream circular backdrop */}
    <circle cx="32" cy="33" r="27" fill={`url(#gtst-bg-${uid})`} stroke="#D5EAE2" strokeWidth="1.2" />

    {/* Stacked Books Base */}
    <rect x="11" y="45" width="38" height="8.5" rx="3" fill={`url(#gtst-teal-${uid})`} stroke="#173C38" strokeWidth="1.4" />
    <rect x="15" y="47.3" width="30" height="3.8" rx="1.4" fill="#FFFFFF" fillOpacity="0.9" />
    <rect x="14" y="37.5" width="32" height="7.8" rx="2.8" fill="#FF6B6B" stroke="#173C38" strokeWidth="1.4" />
    <rect x="18" y="39.8" width="24" height="3.2" rx="1.2" fill="#FFFDF6" fillOpacity="0.92" />

    {/* Rolled Certificate Scroll with Ribbon */}
    <g transform="translate(36, 41) rotate(-14)">
      <rect x="0" y="0" width="21" height="7.2" rx="3.4" fill="#FFFDF6" stroke="#173C38" strokeWidth="1.3" />
      <rect x="8.5" y="-0.6" width="3.8" height="8.4" rx="1.2" fill="#FF6B6B" stroke="#173C38" strokeWidth="1.1" />
    </g>

    {/* Gleaming Golden Trophy + Graduation Cap */}
    <g className="event-anim-float-soft">
      {/* Trophy Handles */}
      <path d="M23 22 C17.5 22.5, 17 29.5, 21.8 31.8" stroke="#E09100" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M41 22 C46.5 22.5, 47 29.5, 42.2 31.8" stroke="#E09100" strokeWidth="2.4" strokeLinecap="round" />
      {/* Trophy Cup */}
      <path
        d="M22 18 H42 L40.2 30.5 C39.5 34.5, 36.2 37, 32 37 C27.8 37, 24.5 34.5, 23.8 30.5 L22 18 Z"
        fill={`url(#gtst-gold-${uid})`}
        stroke="#173C38"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <rect x="29.5" y="36.5" width="5" height="4.5" fill="#FFC107" stroke="#173C38" strokeWidth="1.2" />
      {/* Specular shine */}
      <path d="M26 21.5 L27.2 30.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
      {/* Mini Graduation Cap perched on Trophy */}
      <polygon points="32,7 46,12.5 32,18 18,12.5" fill="#00695C" stroke="#173C38" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M44 13.5 V20.5" stroke="#FFC107" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="44" cy="21" r="2" fill="#FFC107" stroke="#173C38" strokeWidth="1" />
    </g>

    {/* Achievement Sparkle */}
    <path
      className="cartoon-anim-sparkle"
      d="M52 10 L53.4 13.4 L57 14.8 L53.4 16.2 L52 19.6 L50.6 16.2 L47 14.8 L50.6 13.4 Z"
      fill="#FFC107"
    />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* 2. Free Beautician Training: Makeup Brush, Beauty Mirror & Floral Bloom    */
/* -------------------------------------------------------------------------- */
const BeauticianEventIcon: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 64 64" fill="none" className="w-full h-full overflow-visible">
    <defs>
      <radialGradient id={`bt-bg-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF0F5" />
        <stop offset="100%" stopColor="#FFE4EF" />
      </radialGradient>
      <linearGradient id={`bt-pink-${uid}`} x1="12" y1="12" x2="52" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FF85A1" />
        <stop offset="100%" stopColor="#E83E8C" />
      </linearGradient>
      <linearGradient id={`bt-teal-${uid}`} x1="18" y1="16" x2="40" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#10A37F" />
        <stop offset="100%" stopColor="#00695C" />
      </linearGradient>
    </defs>

    <circle cx="32" cy="33" r="27" fill={`url(#bt-bg-${uid})`} stroke="#F9C6DA" strokeWidth="1.2" />

    {/* Compact Beauty Mirror / Palette */}
    <g>
      <circle cx="26" cy="31" r="14" fill={`url(#bt-pink-${uid})`} stroke="#173C38" strokeWidth="1.4" />
      <circle cx="26" cy="31" r="10" fill="#FFFDF6" stroke="#173C38" strokeWidth="1.2" />
      <path d="M21 26 L27 21" stroke="#FFC107" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
      <path d="M22 33 L31 24" stroke="#E8F5F1" strokeWidth="2.5" strokeLinecap="round" />
      {/* Mirror Handle */}
      <rect x="23" y="44.5" width="6" height="10" rx="3" fill={`url(#bt-pink-${uid})`} stroke="#173C38" strokeWidth="1.4" />
    </g>

    {/* Gentle Floating Makeup Brush */}
    <g className="cartoon-anim-brush">
      <g transform="translate(41, 14) rotate(18)">
        {/* Soft Brush Bristles */}
        <path
          d="M2 12 C1 4, 6 0, 9 0 C12 0, 17 4, 16 12 Z"
          fill="#FF85A1"
          stroke="#173C38"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M5 4 C7 1.5, 11 1.5, 13 4" stroke="#FFF0F5" strokeWidth="1.5" strokeLinecap="round" />
        {/* Golden Ferrule */}
        <rect x="4" y="12" width="10" height="5.5" rx="1.2" fill="#FFC107" stroke="#173C38" strokeWidth="1.3" />
        {/* Teal Handle */}
        <rect x="5.5" y="17.5" width="7" height="20" rx="3.5" fill={`url(#bt-teal-${uid})`} stroke="#173C38" strokeWidth="1.4" />
      </g>
    </g>

    {/* Decorative Flower Bloom */}
    <g transform="translate(15, 45)">
      <circle cx="0" cy="-4.5" r="3.5" fill="#FF6B6B" stroke="#173C38" strokeWidth="1.1" />
      <circle cx="4.3" cy="-1.2" r="3.5" fill="#FF85A1" stroke="#173C38" strokeWidth="1.1" />
      <circle cx="2.7" cy="3.8" r="3.5" fill="#FF6B6B" stroke="#173C38" strokeWidth="1.1" />
      <circle cx="-2.7" cy="3.8" r="3.5" fill="#FF85A1" stroke="#173C38" strokeWidth="1.1" />
      <circle cx="-4.3" cy="-1.2" r="3.5" fill="#FF6B6B" stroke="#173C38" strokeWidth="1.1" />
      <circle cx="0" cy="0" r="2.6" fill="#FFC107" stroke="#173C38" strokeWidth="1" />
    </g>

    <path
      className="cartoon-anim-sparkle"
      d="M52 12 L53.3 15 L56.4 16.3 L53.3 17.6 L52 20.6 L50.7 17.6 L47.6 16.3 L50.7 15 Z"
      fill="#FFC107"
    />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* 3. Rangavallika: Colourful Rotating Rangoli Flower & Glowing Diya Lamp     */
/* -------------------------------------------------------------------------- */
const RangavallikaEventIcon: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 64 64" fill="none" className="w-full h-full overflow-visible">
    <defs>
      <radialGradient id={`rg-bg-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF8E1" />
        <stop offset="100%" stopColor="#FFE8D6" />
      </radialGradient>
      <linearGradient id={`rg-diya-${uid}`} x1="16" y1="38" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="60%" stopColor="#EA580C" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>

    <circle cx="32" cy="33" r="27" fill={`url(#rg-bg-${uid})`} stroke="#FCD9B6" strokeWidth="1.2" />

    {/* Gently Rotating Traditional Rangoli Petals */}
    <g className="event-anim-spin-slow">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => (
        <ellipse
          key={angle}
          cx="32"
          cy="17"
          rx="5.2"
          ry="10.5"
          transform={`rotate(${angle} 32 32)`}
          fill={
            index % 4 === 0
              ? '#E83E8C'
              : index % 4 === 1
                ? '#FFC107'
                : index % 4 === 2
                  ? '#10A37F'
                  : '#FF6B6B'
          }
          stroke="#173C38"
          strokeWidth="1.2"
        />
      ))}
      <circle cx="32" cy="32" r="10.5" fill="#FFFDF6" stroke="#173C38" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="6" fill="#FFC107" />
    </g>

    {/* Traditional Clay Diya Resting in Foreground */}
    <g>
      {/* Warm Flickering Flame */}
      <path
        className="event-anim-float-soft"
        d="M32 19 C35.8 24.5, 37.2 29, 35.5 33 C34.4 35.2, 33.2 36, 32 36 C30.8 36, 29.6 35.2, 28.5 33 C26.8 29, 28.2 24.5, 32 19 Z"
        fill="#FFC107"
        stroke="#173C38"
        strokeWidth="1.3"
      />
      <path
        d="M32 24.5 C34 27.5, 34.5 30.5, 32 33.2 C29.5 30.5, 30 27.5, 32 24.5 Z"
        fill="#FFFDF6"
      />
      {/* Diya Bowl */}
      <path
        d="M15 38 C17 48.5, 24 53, 32 53 C40 53, 47 48.5, 49 38 C42 40.5, 22 40.5, 15 38 Z"
        fill={`url(#rg-diya-${uid})`}
        stroke="#173C38"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Decorative Golden Dots on Diya */}
      <circle cx="25" cy="45.5" r="1.6" fill="#FFE082" />
      <circle cx="32" cy="47" r="1.8" fill="#FFE082" />
      <circle cx="39" cy="45.5" r="1.6" fill="#FFE082" />
    </g>
  </svg>
);

/* -------------------------------------------------------------------------- */
/* 4. Teachers Academy: Books, Chalkboard, Graduation Cap & Learning Spark    */
/* -------------------------------------------------------------------------- */
const TeachersEventIcon: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 64 64" fill="none" className="w-full h-full overflow-visible">
    <defs>
      <radialGradient id={`tc-bg-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#E8F5F1" />
        <stop offset="100%" stopColor="#D3EFE6" />
      </radialGradient>
      <linearGradient id={`tc-board-${uid}`} x1="12" y1="14" x2="50" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#008577" />
        <stop offset="100%" stopColor="#004D40" />
      </linearGradient>
    </defs>

    <circle cx="32" cy="33" r="27" fill={`url(#tc-bg-${uid})`} stroke="#B7DFD1" strokeWidth="1.2" />

    {/* Classroom Chalkboard */}
    <rect x="12" y="16" width="38" height="25" rx="5" fill={`url(#tc-board-${uid})`} stroke="#173C38" strokeWidth="1.5" />
    {/* Chalkboard Accent Notes */}
    <path d="M18 24 H32" stroke="#E8F5F1" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.85" />
    <path d="M18 29.5 H28" stroke="#FFC107" strokeWidth="2" strokeLinecap="round" />
    <path d="M18 35 H25" stroke="#E8F5F1" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.65" />

    {/* Glowing Idea Bulb on Right of Chalkboard */}
    <g className="cartoon-anim-sparkle">
      <circle cx="41" cy="27" r="5.2" fill="#FFC107" stroke="#173C38" strokeWidth="1.2" />
      <rect x="39" y="32" width="4" height="2.6" rx="1" fill="#E8F5F1" stroke="#173C38" strokeWidth="1" />
    </g>

    {/* Stacked Books Foreground */}
    <rect x="13" y="45" width="36" height="8.5" rx="3" fill="#FF6B6B" stroke="#173C38" strokeWidth="1.4" />
    <rect x="17" y="47.4" width="28" height="3.6" rx="1.2" fill="#FFFDF6" />
    <rect x="17" y="38.5" width="30" height="7" rx="2.6" fill="#FFC107" stroke="#173C38" strokeWidth="1.4" />
    <rect x="21" y="40.6" width="22" height="2.8" rx="1" fill="#FFFDF6" />

    {/* Floating Graduation Cap Badge */}
    <g className="cartoon-anim-cap">
      <polygon points="31,7 45,12.5 31,18 17,12.5" fill="#173C38" stroke="#FFFFFF" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M43 13.5 V20" stroke="#FFC107" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="43" cy="20.5" r="2" fill="#FFC107" />
    </g>
  </svg>
);

/* -------------------------------------------------------------------------- */
/* 5. Science Project Program: Bubbling Flask, Orbiting Atom & Experiment     */
/* -------------------------------------------------------------------------- */
const ScienceEventIcon: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 64 64" fill="none" className="w-full h-full overflow-visible">
    <defs>
      <radialGradient id={`sc-bg-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#E8F5F1" />
        <stop offset="100%" stopColor="#D6F5EB" />
      </radialGradient>
      <linearGradient id={`sc-liquid-${uid}`} x1="14" y1="32" x2="38" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34D399" />
        <stop offset="55%" stopColor="#10A37F" />
        <stop offset="100%" stopColor="#00695C" />
      </linearGradient>
    </defs>

    <circle cx="32" cy="33" r="27" fill={`url(#sc-bg-${uid})`} stroke="#B7DFD1" strokeWidth="1.2" />

    {/* Orbiting Atom Accent on Upper Right */}
    <g className="event-anim-spin-slow">
      <ellipse cx="44" cy="23" rx="12.5" ry="5" transform="rotate(-32 44 23)" stroke="#008577" strokeWidth="1.7" />
      <ellipse cx="44" cy="23" rx="12.5" ry="5" transform="rotate(32 44 23)" stroke="#FFC107" strokeWidth="1.7" />
      <circle cx="44" cy="23" r="3.4" fill="#FF6B6B" stroke="#173C38" strokeWidth="1.2" />
    </g>

    {/* Conical Erlenmeyer Laboratory Flask */}
    <g>
      <path
        d="M23 16 H33 V25 L41.5 46.5 C42.8 49.8, 40.4 53, 36.8 53 H19.2 C15.6 53, 13.2 49.8, 14.5 46.5 L23 25 V16 Z"
        fill="#FFFFFF"
        stroke="#173C38"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Glowing Emerald Liquid */}
      <path
        d="M19 36.5 H37 L40.2 46 C41.2 48.6, 39.2 51.2, 36.4 51.2 H19.6 C16.8 51.2, 14.8 48.6, 15.8 46 L19 36.5 Z"
        fill={`url(#sc-liquid-${uid})`}
      />
      {/* Rim */}
      <rect x="20.5" y="13.5" width="15" height="3.6" rx="1.8" fill="#008577" stroke="#173C38" strokeWidth="1.3" />
      {/* Floating Experiment Bubbles */}
      <g className="event-anim-float-soft">
        <circle cx="25" cy="44" r="2.2" fill="#E8F5F1" />
        <circle cx="31.5" cy="41" r="1.7" fill="#FFE082" />
        <circle cx="28" cy="31" r="2.1" fill="#10A37F" />
        <circle cx="26.5" cy="10" r="1.8" fill="#FFC107" />
      </g>
    </g>
  </svg>
);

/* -------------------------------------------------------------------------- */
/* 6. Fashion Designing: Studio Dress Mannequin, Tailor Scissors & Swatch     */
/* -------------------------------------------------------------------------- */
const FashionEventIcon: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 64 64" fill="none" className="w-full h-full overflow-visible">
    <defs>
      <radialGradient id={`fa-bg-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF0F5" />
        <stop offset="100%" stopColor="#FFE4EF" />
      </radialGradient>
      <linearGradient id={`fa-dress-${uid}`} x1="18" y1="14" x2="46" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FF7AA8" />
        <stop offset="55%" stopColor="#E83E8C" />
        <stop offset="100%" stopColor="#C2185B" />
      </linearGradient>
    </defs>

    <circle cx="32" cy="33" r="27" fill={`url(#fa-bg-${uid})`} stroke="#F9C6DA" strokeWidth="1.2" />

    {/* Couture Dress on Studio Mannequin */}
    <g className="event-anim-float-soft">
      {/* Mannequin Neck & Stand */}
      <rect x="26.5" y="10.5" width="5" height="5.5" rx="2" fill="#FFC107" stroke="#173C38" strokeWidth="1.3" />
      <path d="M29 48 V55 M22 55 H36" stroke="#173C38" strokeWidth="2" strokeLinecap="round" />

      {/* Fitted Bodice */}
      <path
        d="M22.5 16.5 L29 19 L35.5 16.5 L34 28 H24 L22.5 16.5 Z"
        fill={`url(#fa-dress-${uid})`}
        stroke="#173C38"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Golden Waist Sash */}
      <rect x="23.2" y="27.2" width="11.6" height="3.2" rx="1.4" fill="#FFC107" stroke="#173C38" strokeWidth="1.1" />
      {/* Flowing Flared Skirt */}
      <path
        d="M23.5 30.5 H34.5 L42.5 48.5 C36 51.2, 22 51.2, 15.5 48.5 L23.5 30.5 Z"
        fill={`url(#fa-dress-${uid})`}
        stroke="#173C38"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Subtle Pleat Lines */}
      <path d="M26.5 33 L23 47" stroke="#FFF0F5" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M31.5 33 L35 47" stroke="#FFF0F5" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65" />
    </g>

    {/* Mini Tailor Scissors Accent */}
    <g transform="translate(42, 34) rotate(-18)">
      <path d="M3 10 L11 0 M11 10 L3 0" stroke="#00695C" strokeWidth="2" strokeLinecap="round" />
      <circle cx="3" cy="12" r="2.8" fill="#FFFDF6" stroke="#173C38" strokeWidth="1.3" />
      <circle cx="11" cy="12" r="2.8" fill="#FFFDF6" stroke="#173C38" strokeWidth="1.3" />
    </g>

    <path
      className="cartoon-anim-sparkle"
      d="M49 12 L50.4 15.2 L53.6 16.6 L50.4 18 L49 21.2 L47.6 18 L44.4 16.6 L47.6 15.2 Z"
      fill="#FFC107"
    />
  </svg>
);
