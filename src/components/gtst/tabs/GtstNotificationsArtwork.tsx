import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * Hero left 2D animated illustration: Golden Notification Bell with
 * ringing arcs and live dynamic unread count badge (shown ONLY when unreadCount > 0).
 */
export const GtstNotificationsHeroBellIllustration: React.FC<{
  unreadCount?: number;
  className?: string;
}> = ({ unreadCount = 0, className = 'w-[74px] h-[66px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();
  const badgeLabel = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 110 98"
        fill="none"
        className="w-full h-full overflow-visible drop-shadow-[0_10px_18px_rgba(0,77,64,0.34)]"
      >
        <defs>
          <linearGradient id={`nb-gold-${uid}`} x1="26" y1="16" x2="78" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF08A" />
            <stop offset="48%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id={`nb-rim-${uid}`} x1="20" y1="68" x2="84" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>

        {/* Sound waves */}
        <g className="cartoon-anim-sparkle">
          <path d="M18 38 C12 45 12 56 18 63" stroke="#FDE047" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M10 33 C2 43 2 58 10 68" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          <path d="M90 38 C96 45 96 56 90 63" stroke="#FDE047" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M97 33 C104 43 104 58 97 68" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        </g>

        {/* Bell */}
        <g className="cartoon-anim-cap">
          {/* Top loop */}
          <circle cx="54" cy="17" r="6" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
          {/* Clapper */}
          <circle cx="54" cy="80" r="8.5" fill="#D97706" />
          {/* Bell dome */}
          <path
            d="M54 20 C37 20 28 33 27 51 L21 66 C19.5 70 22 74 26.5 74 H81.5 C86 74 88.5 70 87 66 L81 51 C80 33 71 20 54 20 Z"
            fill={`url(#nb-gold-${uid})`}
            stroke="#FEF08A"
            strokeWidth="1.3"
          />
          {/* Specular highlight */}
          <path
            d="M39 32 C35 38 33 47 32 56"
            stroke="#FFFBEB"
            strokeWidth="3.4"
            strokeLinecap="round"
            opacity="0.75"
          />
          {/* Rim */}
          <rect x="21" y="69" width="66" height="7" rx="3.5" fill={`url(#nb-rim-${uid})`} />

          {/* Dynamic Unread Badge (only rendered when unreadCount > 0) */}
          {unreadCount > 0 && (
            <g>
              <circle cx="80" cy="28" r="15" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.6" />
              <text
                x="80"
                y="33.5"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={badgeLabel.length > 2 ? '11.5' : '15'}
                fontWeight="800"
                fontFamily="sans-serif"
              >
                {badgeLabel}
              </text>
            </g>
          )}
        </g>
      </svg>
    </span>
  );
};

/**
 * Hero right 2D animated illustration: Cheerful student checking alerts
 * on a smartphone with celebratory sparkle rays.
 */
export const GtstNotificationsHeroStudentPhoneIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[126px] h-[96px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-end justify-end shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 156 122" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`np-skin-${uid}`} x1="72" y1="20" x2="118" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F5BC96" />
          </linearGradient>
          <linearGradient id={`np-shirt-${uid}`} x1="60" y1="78" x2="136" y2="122" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CBE8DC" />
            <stop offset="100%" stopColor="#80CBC4" />
          </linearGradient>
        </defs>

        {/* Sparkle rays */}
        <g className="cartoon-anim-sparkle">
          <path d="M12 32 L25 41" stroke="#FDE047" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M8 48 L22 49" stroke="#FDE047" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M26 20 L34 32" stroke="#FBBF24" strokeWidth="3.2" strokeLinecap="round" />
        </g>

        <g className="cartoon-anim-book">
          {/* Hair back */}
          <path
            d="M62 44 C62 20 79 10 98 12 C117 14 134 30 135 56 C135 72 130 84 123 92 H68 C62 80 60 62 62 44 Z"
            fill="#004D40"
          />
          <path
            d="M122 36 C139 34 150 48 144 66 C139 76 130 77 126 70 Z"
            fill="#004D40"
          />

          {/* Shoulders & Shirt */}
          <path
            d="M52 122 C54 95 70 80 96 80 C120 80 134 95 138 122 Z"
            fill={`url(#np-shirt-${uid})`}
          />
          <path d="M82 80 L96 91 L109 80 Z" fill="#FFFFFF" />
          {/* Backpack straps */}
          <path d="M74 85 C70 98 68 110 69 122" stroke="#00796B" strokeWidth="6" strokeLinecap="round" />
          <path d="M118 85 C122 98 124 110 123 122" stroke="#00796B" strokeWidth="6" strokeLinecap="round" />

          {/* Neck */}
          <rect x="89" y="67" width="12" height="14" rx="5" fill="#F2B48C" />

          {/* Face */}
          <ellipse cx="95" cy="46" rx="22" ry="23" fill={`url(#np-skin-${uid})`} />
          {/* Bangs */}
          <path
            d="M73 42 C75 24 87 16 102 18 C113 19 119 28 119 40 C110 33 102 29 94 31 C86 33 80 38 73 42 Z"
            fill="#004D40"
          />
          {/* Eyes & smile */}
          <circle cx="86" cy="45" r="2.7" fill="#172B27" />
          <circle cx="104" cy="45" r="2.7" fill="#172B27" />
          <circle cx="87" cy="44" r="0.9" fill="#FFFFFF" />
          <circle cx="105" cy="44" r="0.9" fill="#FFFFFF" />
          <ellipse cx="81" cy="51" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="109" cy="51" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <path d="M88 55 Q95 63 102 55 Z" fill="#C93B6B" />
          <path d="M90 55 H100" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />

          {/* Smartphone held in front-left */}
          <g transform="rotate(-14 55 86)">
            <rect x="42" y="64" width="26" height="44" rx="6" fill="#004D40" stroke="#80CBC4" strokeWidth="1.4" />
            <rect x="45.5" y="69" width="19" height="33" rx="3" fill="#00695C" />
            <rect x="48.5" y="75" width="13" height="4" rx="2" fill="#FFFFFF" opacity="0.9" />
            <rect x="48.5" y="82" width="10" height="3.2" rx="1.6" fill="#B7DFD1" opacity="0.85" />
            <circle cx="62" cy="70" r="4.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>

          {/* Hands holding smartphone */}
          <ellipse cx="44" cy="96" rx="6.5" ry="5.5" fill={`url(#np-skin-${uid})`} />
          <ellipse cx="67" cy="100" rx="6.5" ry="5.5" fill={`url(#np-skin-${uid})`} />
        </g>
      </svg>
    </span>
  );
};

/**
 * Bottom Notifications Footer Illustration: Soft lavender rolling waves with
 * an open purple announcement envelope, golden notification bell, stacked books,
 * sparkles, and botanical leaves.
 */
export const GtstNotificationsFooterIllustration: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <div
      aria-hidden="true"
      className="relative -mx-4 mt-1 overflow-hidden pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 420 132"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-[126px] sm:h-[138px] block"
        fill="none"
      >
        <defs>
          <linearGradient id={`nf-wave1-${uid}`} x1="0" y1="30" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CBE8DC" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#B7DFD1" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#CBE8DC" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`nf-wave2-${uid}`} x1="0" y1="60" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A7D9C9" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.82" />
          </linearGradient>
        </defs>
        <path
          d="M0 78 C75 40 160 100 245 72 C325 46 375 56 420 74 L420 132 L0 132 Z"
          fill={`url(#nf-wave1-${uid})`}
        />
        <path
          d="M0 98 C105 68 205 122 315 88 C365 72 396 76 420 86 L420 132 L0 132 Z"
          fill={`url(#nf-wave2-${uid})`}
        />
      </svg>

      <span
        ref={containerRef}
        data-anim-playing={isPlaying ? 'true' : 'false'}
        className={`absolute left-1/2 bottom-1 -translate-x-1/2 w-[240px] h-[120px] flex items-end justify-center ${
          isPlaying ? '' : 'cartoon-paused'
        }`}
      >
        <svg viewBox="0 0 240 122" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`nf-env-${uid}`} x1="68" y1="42" x2="176" y2="112" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#004D40" />
            </linearGradient>
            <linearGradient id={`nf-bell-${uid}`} x1="142" y1="18" x2="180" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>

          <ellipse cx="122" cy="112" rx="88" ry="7.5" fill="#00796B" opacity="0.2" />

          {/* Botanical leaves */}
          <path d="M62 104 C44 95 36 80 41 64 C54 72 62 86 65 102 Z" fill="#34D399" />
          <path d="M56 106 C38 101 28 92 30 80 C43 85 52 94 58 104 Z" fill="#10B981" />
          <path d="M180 104 C198 95 206 80 201 64 C188 72 180 86 177 102 Z" fill="#34D399" />
          <path d="M186 106 C204 101 214 92 212 80 C199 85 190 94 184 104 Z" fill="#10B981" />

          {/* Celebratory sparkles */}
          <g className="cartoon-anim-sparkle">
            <path d="M58 26 L67 36" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M50 40 L63 44" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M168 12 L173 4" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
            <path d="M179 18 L188 13" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
            <path d="M183 28 L192 27" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          </g>

          {/* Open Purple Announcement Envelope */}
          <g className="cartoon-anim-book">
            {/* Back flap */}
            <path d="M72 52 L122 22 L172 52 Z" fill="#00796B" />
            {/* Announcement letter sheet inside */}
            <rect x="86" y="34" width="72" height="58" rx="8" fill="#FFFFFF" stroke="#D6ECE3" strokeWidth="1.5" />
            <rect x="96" y="45" width="44" height="4.5" rx="2.2" fill="#80CBC4" />
            <rect x="96" y="54" width="52" height="4" rx="2" fill="#B7DFD1" />
            <rect x="96" y="63" width="46" height="4" rx="2" fill="#B7DFD1" />
            {/* Envelope front body */}
            <rect x="70" y="52" width="104" height="58" rx="10" fill={`url(#nf-env-${uid})`} />
            <path d="M72 54 L122 86 L172 54" stroke="#80CBC4" strokeWidth="2" strokeLinecap="round" opacity="0.55" />

            {/* Mini stacked books on front-left */}
            <rect x="44" y="96" width="66" height="14" rx="4.5" fill="#F59E0B" />
            <rect x="50" y="99.5" width="54" height="7" rx="2" fill="#FFFBEB" />
            <rect x="50" y="84" width="56" height="12" rx="4" fill="#00897B" />
            <rect x="56" y="87" width="44" height="6" rx="2" fill="#F2FBF7" />
          </g>

          {/* Floating Golden Notification Bell */}
          <g className="cartoon-anim-cap" transform="rotate(14 162 44)">
            <circle cx="162" cy="21" r="4.5" fill="#F59E0B" />
            <circle cx="162" cy="63" r="6" fill="#D97706" />
            <path
              d="M162 23 C150 23 144 33 143 45 L139 55 C138 58 140 60 143 60 H181 C184 60 186 58 185 55 L181 45 C180 33 174 23 162 23 Z"
              fill={`url(#nf-bell-${uid})`}
              stroke="#FEF08A"
              strokeWidth="1.2"
            />
          </g>
        </svg>
      </span>
    </div>
  );
};
