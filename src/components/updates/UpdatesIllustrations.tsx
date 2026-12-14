import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

export interface IllustrationProps {
  className?: string;
}

/**
 * Glossy 2D/3D-style animated hero illustration for the Updates & Announcements
 * banner featuring a playful megaphone, tilted announcement checklist clipboard,
 * gleaming golden notification bell, and floating stars.
 */
export const UpdatesHeroIllustration: React.FC<IllustrationProps> = ({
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
        viewBox="0 0 192 142"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={`up-glow-${uid}`} cx="54%" cy="52%" r="50%">
            <stop offset="0%" stopColor="#FF8585" stopOpacity="0.46" />
            <stop offset="56%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#00695C" stopOpacity="0" />
          </radialGradient>

          {/* Megaphone gradients */}
          <linearGradient id={`mega-cone-${uid}`} x1="28" y1="36" x2="88" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#E8F9F1" />
            <stop offset="100%" stopColor="#80CBC4" />
          </linearGradient>
          <linearGradient id={`mega-flare-${uid}`} x1="22" y1="38" x2="64" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="52%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id={`mega-handle-${uid}`} x1="62" y1="68" x2="96" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          {/* Clipboard gradients */}
          <linearGradient id={`board-bg-${uid}`} x1="94" y1="26" x2="162" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`paper-bg-${uid}`} x1="96" y1="32" x2="156" y2="114" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>

          {/* Golden notification bell gradients */}
          <linearGradient id={`bell-gold-${uid}`} x1="142" y1="16" x2="180" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="42%" stopColor="#FBBF24" />
            <stop offset="85%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <filter id={`up-shadow-${uid}`} x="-20%" y="-20%" width="140%" height="145%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#003B31" floodOpacity="0.34" />
          </filter>
        </defs>

        {/* Soft ambient radial aura */}
        <ellipse cx="102" cy="74" rx="82" ry="56" fill={`url(#up-glow-${uid})`} />

        {/* Subtle ground contact shadows */}
        <ellipse cx="62" cy="120" rx="34" ry="7" fill="#172B27" fillOpacity="0.34" />
        <ellipse cx="132" cy="124" rx="36" ry="7" fill="#172B27" fillOpacity="0.34" />

        {/* Floating stars & sound burst sparks */}
        <g className="cartoon-anim-sparkle">
          {/* Sound burst lines left of megaphone */}
          <path d="M18 46 L10 38" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 63 L5 64" stroke="#FBBF24" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M21 79 L14 87" stroke="#FF8585" strokeWidth="3.6" strokeLinecap="round" />

          {/* Floating golden star top center */}
          <path
            d="M92 14 L95.3 21.2 L103.2 22.3 L97.4 27.9 L98.8 35.8 L92 32.1 L85.2 35.8 L86.6 27.9 L80.8 22.3 L88.7 21.2 Z"
            fill="#FBBF24"
            stroke="#FEF9C3"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />

          {/* Shimmering 4-point sparkles */}
          <path
            d="M174 88 L176 93 L181 95 L176 97 L174 102 L172 97 L167 95 L172 93 Z"
            fill="#FEF08A"
          />
          <circle cx="34" cy="24" r="3.2" fill="#38BDF8" />
          <circle cx="176" cy="68" r="2.8" fill="#FF8585" />
        </g>

        {/* Tilted Announcement Checklist Clipboard */}
        <g className="cartoon-anim-calendar" filter={`url(#up-shadow-${uid})`}>
          <g transform="rotate(9 130 76)">
            {/* Violet outer clipboard board */}
            <rect
              x="92"
              y="26"
              width="70"
              height="94"
              rx="15"
              fill={`url(#board-bg-${uid})`}
              stroke="#B7DFD1"
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />

            {/* Crisp white announcement sheet */}
            <rect
              x="98"
              y="33"
              width="58"
              height="80"
              rx="11"
              fill={`url(#paper-bg-${uid})`}
            />

            {/* Metallic lavender clip at top */}
            <rect
              x="113"
              y="19"
              width="28"
              height="14"
              rx="7"
              fill="#B7DFD1"
              stroke="#00796B"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <circle cx="127" cy="26" r="2.5" fill="#00695C" />

            {/* 3 Checklist Rows with Checked Boxes */}
            {[48, 68, 88].map((y, idx) => (
              <g key={y}>
                <rect
                  x="105"
                  y={y}
                  width="13"
                  height="13"
                  rx="4"
                  fill={idx === 0 ? '#00695C' : idx === 1 ? '#3B82F6' : '#FF6B6B'}
                />
                <path
                  d={`M${108.5} ${y + 6.7} L${111} ${y + 9.2} L${115.5} ${y + 4.3}`}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="123"
                  y={y + 2}
                  width={idx === 2 ? '24' : '27'}
                  height="4"
                  rx="2"
                  fill="#00695C"
                  fillOpacity="0.48"
                />
                <rect
                  x="123"
                  y={y + 8.5}
                  width={idx === 1 ? '18' : '21'}
                  height="3"
                  rx="1.5"
                  fill="#26A69A"
                  fillOpacity="0.45"
                />
              </g>
            ))}
          </g>
        </g>

        {/* Glossy 2D/3D Megaphone on the Left */}
        <g className="cartoon-anim-cap" filter={`url(#up-shadow-${uid})`}>
          <g transform="rotate(-14 60 72)">
            {/* Blue Handle Grip */}
            <path
              d="M64 82 L75 104 C77 108 74 112 70 112 H62 C58 112 56 108 57 104 L54 83 Z"
              fill={`url(#mega-handle-${uid})`}
            />

            {/* Back Blue Cap */}
            <rect
              x="76"
              y="62"
              width="19"
              height="24"
              rx="9.5"
              fill={`url(#mega-handle-${uid})`}
            />

            {/* Main Glossy White Megaphone Cone */}
            <path
              d="M34 38 L82 58 V88 L34 98 C28 99 24 91 24 68 C24 45 28 36 34 38 Z"
              fill={`url(#mega-cone-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />

            {/* Top specular sheen stripe */}
            <path
              d="M36 45 L77 62 V69 L35 56 Z"
              fill="#FFFFFF"
              fillOpacity="0.65"
            />

            {/* Blue Accent Collar Band */}
            <path
              d="M74 55 L84 59 V87 L74 90 Z"
              fill={`url(#mega-handle-${uid})`}
            />

            {/* Golden Yellow Front Mouth Flare */}
            <ellipse
              cx="33"
              cy="68"
              rx="14"
              ry="30"
              fill={`url(#mega-flare-${uid})`}
              stroke="#FFFBEB"
              strokeWidth="2.2"
            />
            <ellipse
              cx="35"
              cy="68"
              rx="8.5"
              ry="20"
              fill="#D97706"
              fillOpacity="0.45"
            />
            <circle cx="38" cy="68" r="5" fill="#FEF08A" />
          </g>
        </g>

        {/* Gleaming Golden Notification Bell Upper Right */}
        <g className="cartoon-anim-bell" filter={`url(#up-shadow-${uid})`}>
          <g transform="rotate(14 162 40)">
            {/* Bell Top Loop */}
            <circle
              cx="162"
              cy="17"
              r="4.5"
              fill="none"
              stroke="#FEF08A"
              strokeWidth="3"
            />
            {/* Bell Dome */}
            <path
              d="M162 20 C150 20 144 29 144 41 V49 L139 55 C138 56.5 139 58 141 58 H183 C185 58 186 56.5 185 55 L180 49 V41 C180 29 174 20 162 20 Z"
              fill={`url(#bell-gold-${uid})`}
              stroke="#FFFBEB"
              strokeOpacity="0.7"
              strokeWidth="1.2"
            />
            {/* Gloss Highlight on Bell */}
            <path
              d="M153 26 C149 30 148 36 148 44"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Bell Clapper */}
            <circle cx="162" cy="61" r="4.8" fill="#D97706" />
          </g>
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D/3D vector illustration for the Updates empty state featuring
 * a soft lavender halo, glossy notification bell, checklist sheet, and stars.
 */
export const UpdatesEmptyIllustration: React.FC<IllustrationProps> = ({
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
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <radialGradient id={`em-halo-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8F9F1" />
            <stop offset="72%" stopColor="#FFFDF6" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`em-bell-${uid}`} x1="56" y1="20" x2="96" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id={`em-doc-${uid}`} x1="24" y1="34" x2="78" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
        </defs>

        <circle cx="60" cy="60" r="54" fill={`url(#em-halo-${uid})`} />
        <circle cx="60" cy="60" r="42" fill="#E8F9F1" fillOpacity="0.72" />

        {/* Floating sparkles */}
        <g className="cartoon-anim-sparkle">
          <path
            d="M22 30 L24 35 L29 37 L24 39 L22 44 L20 39 L15 37 L20 35 Z"
            fill="#00897B"
          />
          <path
            d="M98 76 L99.6 80 L104 81.5 L99.6 83 L98 87 L96.4 83 L92 81.5 L96.4 80 Z"
            fill="#F59E0B"
          />
          <circle cx="96" cy="28" r="3" fill="#FF6B6B" />
        </g>

        {/* Crisp Checklist Notice Document */}
        <g className="cartoon-anim-calendar">
          <rect
            x="27"
            y="38"
            width="52"
            height="62"
            rx="12"
            fill={`url(#em-doc-${uid})`}
            stroke="#80CBC4"
            strokeWidth="1.6"
          />
          <rect x="36" y="50" width="10" height="10" rx="3" fill="#00695C" />
          <path
            d="M39 55 L41 57 L44.5 53"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="50" y="52" width="20" height="3.5" rx="1.75" fill="#00695C" fillOpacity="0.45" />
          <rect x="50" y="57.5" width="14" height="2.5" rx="1.25" fill="#26A69A" fillOpacity="0.5" />

          <rect x="36" y="67" width="10" height="10" rx="3" fill="#FF6B6B" />
          <path
            d="M39 72 L41 74 L44.5 70"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="50" y="69" width="22" height="3.5" rx="1.75" fill="#00695C" fillOpacity="0.4" />
          <rect x="50" y="74.5" width="15" height="2.5" rx="1.25" fill="#26A69A" fillOpacity="0.45" />

          <rect x="36" y="84" width="34" height="4" rx="2" fill="#B7DFD1" />
        </g>

        {/* Glossy Golden Bell on Top Right */}
        <g className="cartoon-anim-bell">
          <g transform="rotate(14 78 44)">
            <circle cx="78" cy="24" r="3.5" fill="none" stroke="#F59E0B" strokeWidth="2.4" />
            <path
              d="M78 26 C68 26 63 33 63 43 V49 L59 54 C58.3 55.2 59.2 56.5 60.6 56.5 H95.4 C96.8 56.5 97.7 55.2 97 54 L93 49 V43 C93 33 88 26 78 26 Z"
              fill={`url(#em-bell-${uid})`}
              stroke="#FFFBEB"
              strokeWidth="1.2"
            />
            <circle cx="78" cy="59.5" r="4" fill="#D97706" />
          </g>
        </g>
      </svg>
    </span>
  );
};

/**
 * Glossy 2D cartoon Graduation Cap badge for the Explore Programs quick card.
 */
export const ExploreProgramsIcon: React.FC<IllustrationProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`ep-bg-${uid}`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8F9F1" />
          <stop offset="100%" stopColor="#CBE8DC" />
        </linearGradient>
        <linearGradient id={`ep-cap-${uid}`} x1="10" y1="12" x2="38" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00897B" />
          <stop offset="100%" stopColor="#004D40" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill={`url(#ep-bg-${uid})`} />
      <path
        d="M24 13 L39 20.2 L24 27.4 L9 20.2 Z"
        fill={`url(#ep-cap-${uid})`}
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M15 24 V30.5 C15 33.2 19 35.5 24 35.5 C29 35.5 33 33.2 33 30.5 V24 L24 28.4 L15 24 Z"
        fill="#00695C"
      />
      <path d="M36 22 V31" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="36" cy="32.5" r="2.2" fill="#FBBF24" />
    </svg>
  );
};

/**
 * Glossy 2D cartoon Calendar badge for the Explore Events quick card.
 */
export const ExploreEventsIcon: React.FC<IllustrationProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`ee-bg-${uid}`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8F9F1" />
          <stop offset="100%" stopColor="#CBE8DC" />
        </linearGradient>
        <linearGradient id={`ee-top-${uid}`} x1="12" y1="13" x2="36" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00897B" />
          <stop offset="100%" stopColor="#FF6B6B" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill={`url(#ee-bg-${uid})`} />
      <rect
        x="11"
        y="14"
        width="26"
        height="23"
        rx="6"
        fill="#FFFFFF"
        stroke="#00695C"
        strokeWidth="1.6"
      />
      <path
        d="M11 19 C11 16.2 13.2 14 16 14 H32 C34.8 14 37 16.2 37 19 V21 H11 V19 Z"
        fill={`url(#ee-top-${uid})`}
      />
      <rect x="17" y="10.5" width="3" height="6" rx="1.5" fill="#004D40" />
      <rect x="28" y="10.5" width="3" height="6" rx="1.5" fill="#004D40" />
      <rect x="16" y="25" width="4.5" height="4" rx="1.2" fill="#26A69A" />
      <rect x="22" y="25" width="4.5" height="4" rx="1.2" fill="#FF6B6B" />
      <rect x="28" y="25" width="4.5" height="4" rx="1.2" fill="#26A69A" />
      <rect x="16" y="30.5" width="4.5" height="3.5" rx="1.2" fill="#B7DFD1" />
      <rect x="22" y="30.5" width="4.5" height="3.5" rx="1.2" fill="#B7DFD1" />
    </svg>
  );
};
