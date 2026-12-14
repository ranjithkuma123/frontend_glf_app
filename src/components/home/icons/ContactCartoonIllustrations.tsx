import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';
import type { CartoonIconProps } from './ProgramsCartoonIcon.tsx';

/**
 * 1. Contact Us Hero Illustration — Open golden-amber envelope with message
 * sheet, glossy cyan-blue telephone handset, chat bubble with rose-pink dots,
 * floating pink paper plane, and sparkles.
 */
export const ContactHeroIllustration: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 184 116"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`ch-env-${uid}`} x1="72" y1="54" x2="148" y2="106" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`ch-phone-${uid}`} x1="40" y1="56" x2="94" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="50%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`ch-plane-${uid}`} x1="8" y1="10" x2="46" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FFF0F0" />
            <stop offset="100%" stopColor="#FF8585" />
          </linearGradient>
          <filter id={`ch-sh-${uid}`} x="-14%" y="-14%" width="128%" height="132%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#172B27" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Subtle Dashed Paper Plane Flight Trail */}
        <path
          d="M2 80C18 68 20 50 32 34"
          stroke="#FFFFFF"
          strokeOpacity="0.34"
          strokeWidth="1.8"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />

        {/* Floating Pink-White Paper Plane */}
        <g className="cartoon-anim-cap" filter={`url(#ch-sh-${uid})`}>
          <path
            d="M12 20L46 11L32 35L25 26L12 20Z"
            fill={`url(#ch-plane-${uid})`}
            stroke="#FF6B6B"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M46 11L25 26L26 33L31 28" fill="#FF6B6B" fillOpacity="0.45" />
        </g>

        <g filter={`url(#ch-sh-${uid})`}>
          {/* Open Envelope & Message Sheet */}
          <g className="cartoon-anim-book">
            {/* Back envelope flap */}
            <path
              d="M72 60L110 34L148 60V98C148 102.4 144.4 106 140 106H80C75.6 106 72 102.4 72 98V60Z"
              fill="#D97706"
              stroke="#B45309"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Crisp White Message Sheet */}
            <rect
              x="81"
              y="26"
              width="58"
              height="62"
              rx="8"
              transform="rotate(-4 110 57)"
              fill="#FFFFFF"
              stroke="#E8F9F1"
              strokeWidth="1.2"
            />
            <g transform="rotate(-4 110 57)">
              <rect x="91" y="38" width="28" height="4" rx="2" fill="#80CBC4" />
              <rect x="91" y="47" width="38" height="3.5" rx="1.75" fill="#B7DFD1" />
              <rect x="91" y="55" width="34" height="3.5" rx="1.75" fill="#E6F5F3" />
              <rect x="91" y="63" width="24" height="3.5" rx="1.75" fill="#FFF0F0" />
            </g>

            {/* Front Envelope Fold */}
            <path
              d="M72 60L110 85L148 60V98C148 102.4 144.4 106 140 106H80C75.6 106 72 102.4 72 98V60Z"
              fill={`url(#ch-env-${uid})`}
              stroke="#B45309"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M75 103L102 80" stroke="#FEF08A" strokeWidth="1.6" strokeOpacity="0.6" strokeLinecap="round" />
            <path d="M145 103L118 80" stroke="#FEF08A" strokeWidth="1.6" strokeOpacity="0.6" strokeLinecap="round" />
          </g>

          {/* Glossy Cyan-Blue Telephone Handset */}
          <g className="cartoon-anim-bell">
            <path
              d="M52 57C46 58 43 64 45 71C49 85 60 99 75 105C82 108 88 105 90 100L92 95C93.5 91.5 92 87.5 88.5 86L80.5 82.5C77.8 81.3 74.7 82.2 73 84.5L70.5 87.8C65 84.5 60.5 79.8 57.5 74L61.2 71.5C63.6 69.8 64.5 66.8 63.4 64L60 56.5C58.5 53.3 55 56.2 52 57Z"
              fill={`url(#ch-phone-${uid})`}
              stroke="#1D4ED8"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M52 67C55 77 62 87 72 93"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeOpacity="0.48"
            />
          </g>

          {/* Cute Floating White Speech Bubble with Rose-Pink Dots */}
          <g className="cartoon-anim-heart">
            <path
              d="M135 28C135 19.2 144.2 12 155.5 12C166.8 12 176 19.2 176 28C176 36.8 166.8 44 155.5 44C152 44 148.7 43.3 145.8 42L137 45.5L139.6 38.2C136.7 35.4 135 31.9 135 28Z"
              fill="#FFFFFF"
              stroke="#E8F9F1"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="147.5" cy="28" r="3" fill="#FF6B6B" />
            <circle cx="155.5" cy="28" r="3" fill="#FF8585" />
            <circle cx="163.5" cy="28" r="3" fill="#FF6B6B" />
          </g>
        </g>

        {/* Warm Amber Notification Sparks */}
        <g className="cartoon-anim-sparkle">
          <path d="M56 36L63 42" stroke="#FBBF24" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M50 46L59 48.5" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <path d="M65 28L67.5 36" stroke="#FEF08A" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2. Administrative Office Building — 2D cartoon modern glass office building
 * with GLF header sign, violet/blue architectural glass, lush foliage, & sparks.
 */
export const OfficeBuildingCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 128 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`ob-wall-${uid}`} x1="28" y1="16" x2="88" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#FFFDF6" />
            <stop offset="100%" stopColor="#B7DFD1" />
          </linearGradient>
          <linearGradient id={`ob-side-${uid}`} x1="84" y1="16" x2="112" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`ob-glass-${uid}`} x1="34" y1="30" x2="80" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`ob-tree-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <filter id={`ob-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#004D40" floodOpacity="0.2" />
          </filter>
        </defs>

        {/* Ground Base */}
        <ellipse cx="64" cy="85" rx="52" ry="6" fill="#00695C" fillOpacity="0.12" />

        <g filter={`url(#ob-sh-${uid})`} className="cartoon-anim-book">
          {/* Building Front Facade */}
          <path
            d="M28 31L84 16V82H28V31Z"
            fill={`url(#ob-wall-${uid})`}
            stroke="#00897B"
            strokeOpacity="0.45"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Building Right Perspective Side */}
          <path
            d="M84 16L108 31V82H84V16Z"
            fill={`url(#ob-side-${uid})`}
            stroke="#004D40"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Side Windows */}
          <path d="M89 32L103 40V46L89 39V32Z" fill="#E6F5F3" fillOpacity="0.72" />
          <path d="M89 45L103 52V58L89 52V45Z" fill="#E6F5F3" fillOpacity="0.65" />
          <path d="M89 58L103 64V70L89 65V58Z" fill="#E6F5F3" fillOpacity="0.58" />

          {/* Front Glass Curtain Windows */}
          <path d="M34 36L78 24V36L34 46V36Z" fill={`url(#ob-glass-${uid})`} fillOpacity="0.82" />
          {/* Crisp GLF Sign Board */}
          <path d="M36 47L76 38V53L36 60V47Z" fill="#FFFFFF" stroke="#80CBC4" strokeWidth="1.2" />
          <text
            x="56"
            y="53"
            textAnchor="middle"
            transform="rotate(-11 56 50)"
            fill="#004D40"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="12"
            letterSpacing="0.06em"
          >
            GLF
          </text>

          {/* Ground Entrance Doors */}
          <rect x="44" y="63" width="26" height="19" rx="2.5" fill="#FDE68A" stroke="#00695C" strokeWidth="1.2" />
          <path d="M57 63V82" stroke="#00695C" strokeWidth="1.2" />

          {/* Lush Green Bushes Left & Right */}
          <g className="cartoon-anim-leaf-left">
            <circle cx="19" cy="70" r="10.5" fill={`url(#ob-tree-${uid})`} />
            <circle cx="26" cy="75" r="8" fill="#10B981" />
            <circle cx="14" cy="76" r="7" fill="#059669" />
          </g>
          <g className="cartoon-anim-leaf-right">
            <circle cx="111" cy="72" r="9.5" fill={`url(#ob-tree-${uid})`} />
            <circle cx="104" cy="77" r="7.5" fill="#10B981" />
          </g>
        </g>

        {/* Warm Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M107 14L112 20" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M116 20L109 24" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 3. Registered Office Folded Map & Bouncing Rose-Pink Location Pin.
 */
export const MapLocationPinCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 124 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`mp-pin-${uid}`} x1="48" y1="10" x2="82" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="52%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#C93B3B" />
          </linearGradient>
          <linearGradient id={`mp-water-${uid}`} x1="16" y1="54" x2="108" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <filter id={`mp-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#06B6D4" floodOpacity="0.24" />
          </filter>
        </defs>

        <ellipse cx="62" cy="86" rx="44" ry="5.5" fill="#2563EB" fillOpacity="0.12" />

        <g filter={`url(#mp-sh-${uid})`}>
          {/* Folded 3D Pastel Map Base */}
          <path
            d="M14 78L27 48L54 55L82 46L110 55L98 83L72 75L44 84L14 78Z"
            fill="#FFFFFF"
            stroke="#BAE6FD"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Green Park Blocks */}
          <path d="M29 52L52 58L48 70L23 65L29 52Z" fill="#A7F3D0" />
          <path d="M81 50L104 58L98 70L76 63L81 50Z" fill="#6EE7B7" />
          {/* Cyan River & Roads */}
          <path d="M21 74L44 79L72 70L95 78L99 69L73 61L45 70L24 65L21 74Z" fill={`url(#mp-water-${uid})`} fillOpacity="0.8" />
          <path d="M54 55L44 84" stroke="#E6F5F3" strokeWidth="2.2" />
          <path d="M82 46L72 75" stroke="#E6F5F3" strokeWidth="2.2" />

          {/* Pin Drop Shadow on Map */}
          <ellipse cx="64" cy="65" rx="10" ry="3.6" fill="#172B27" fillOpacity="0.18" />

          {/* Gently Bouncing Rose-Pink Location Pin */}
          <g className="cartoon-anim-calendar">
            <path
              d="M64 10C51.3 10 41 20.2 41 32.8C41 48.2 60.5 62.6 62.4 64C63.3 64.7 64.7 64.7 65.6 64C67.5 62.6 87 48.2 87 32.8C87 20.2 76.7 10 64 10Z"
              fill={`url(#mp-pin-${uid})`}
              stroke="#A82626"
              strokeWidth="1.5"
            />
            <circle cx="64" cy="32" r="9.5" fill="#FFFFFF" />
            <path d="M51 24C53.5 18 58 15 63.5 15" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.55" />
          </g>
        </g>

        {/* Warm Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M26 20L32 26" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <path d="M19 30L28 32" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 4. Violet & Pink 2D Cartoon Telephone Handset Illustration.
 */
export const PhoneHandsetCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 84 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`ph-body-${uid}`} x1="16" y1="14" x2="68" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="50%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <filter id={`ph-sh-${uid}`} x="-14%" y="-14%" width="128%" height="128%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#00695C" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Soft pastel halo */}
        <circle cx="42" cy="40" r="28" fill="#FFF0F0" fillOpacity="0.72" />

        {/* Gently ringing handset */}
        <g className="cartoon-anim-bell" filter={`url(#ph-sh-${uid})`}>
          <path
            d="M27 17C20 18 16 25 19 34C24 49 36 61 52 66C60 69 66 65 68 59L70 54C71.5 50 69.8 46 66 44.5L57.5 41C54.5 39.8 51.2 40.8 49.4 43.2L46.8 46.8C41 43.4 36.2 38.6 33 32.8L36.8 30C39.2 28.2 40.2 25 39 22L35.4 14.2C33.8 11 30 16.2 27 17Z"
            fill={`url(#ph-body-${uid})`}
            stroke="#003D33"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M26 28C30 39 38 49 49 55"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
        </g>

        {/* Sound Signal Waves */}
        <g className="cartoon-anim-arcs">
          <path d="M51 17C57 18.5 62 23.5 63.5 29.5" stroke="#FF6B6B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M54 10C63 12 70 19 72 28" stroke="#00897B" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.75" />
        </g>
      </svg>
    </span>
  );
};

/**
 * 5. Email Contact Illustration — Golden-amber open envelope with violet '@'
 * message sheet peeking out and warm sparkles.
 */
export const EmailEnvelopeCartoonIcon: React.FC<CartoonIconProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg
        viewBox="0 0 112 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`em-env-${uid}`} x1="28" y1="36" x2="98" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <filter id={`em-sh-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="5" stdDeviation="3" floodColor="#D97706" floodOpacity="0.24" />
          </filter>
        </defs>

        <ellipse cx="64" cy="76" rx="34" ry="4.8" fill="#FF6B6B" fillOpacity="0.14" />

        <g filter={`url(#em-sh-${uid})`} className="cartoon-anim-book">
          {/* Back Flap */}
          <path
            d="M28 38L64 14L100 38V68C100 72.4 96.4 76 92 76H36C31.6 76 28 72.4 28 68V38Z"
            fill="#D97706"
            stroke="#B45309"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* White Letter Sheet with @ Symbol */}
          <rect
            x="38"
            y="14"
            width="52"
            height="48"
            rx="8"
            fill="#FFFFFF"
            stroke="#E8F9F1"
            strokeWidth="1.3"
          />
          <text
            x="64"
            y="43"
            textAnchor="middle"
            fill="#00695C"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="26"
          >
            @
          </text>

          {/* Front Golden Envelope Fold */}
          <path
            d="M28 38L64 60L100 38V68C100 72.4 96.4 76 92 76H36C31.6 76 28 72.4 28 68V38Z"
            fill={`url(#em-env-${uid})`}
            stroke="#B45309"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M32 73L56 55" stroke="#FEF08A" strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
          <path d="M96 73L72 55" stroke="#FEF08A" strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
        </g>

        {/* Warm Amber & Pink Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M14 26L21 31" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <path d="M8 36L17 38" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M20 18L22.5 25" stroke="#FF6B6B" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};
