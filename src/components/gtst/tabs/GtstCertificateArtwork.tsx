import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * Hero left 2D animated illustration: Graduation Cap on stacked books
 * with laurel sprigs and a rolled certificate scroll sealed with a gold medal.
 */
export const GtstCertificateHeroCapScrollIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[78px] h-[66px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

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
        viewBox="0 0 116 96"
        fill="none"
        className="w-full h-full overflow-visible drop-shadow-[0_10px_18px_rgba(0,77,64,0.34)]"
      >
        <defs>
          <linearGradient id={`ch-cap-${uid}`} x1="26" y1="8" x2="90" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#10564D" />
          </linearGradient>
          <linearGradient id={`ch-scroll-${uid}`} x1="44" y1="62" x2="96" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF7E6" />
            <stop offset="100%" stopColor="#E6CEAE" />
          </linearGradient>
        </defs>

        {/* Laurel sprigs behind cap */}
        <g opacity="0.95">
          <path d="M27 56 C16 47 14 33 19 21" stroke="#FBBF24" strokeWidth="2.3" strokeLinecap="round" />
          <ellipse cx="17" cy="44" rx="4.5" ry="2.2" transform="rotate(-24 17 44)" fill="#FDE047" />
          <ellipse cx="16" cy="34" rx="4.5" ry="2.2" transform="rotate(-8 16 34)" fill="#FDE047" />
          <ellipse cx="20" cy="24" rx="4.2" ry="2" transform="rotate(14 20 24)" fill="#FDE047" />

          <path d="M89 56 C100 47 102 33 97 21" stroke="#FBBF24" strokeWidth="2.3" strokeLinecap="round" />
          <ellipse cx="99" cy="44" rx="4.5" ry="2.2" transform="rotate(24 99 44)" fill="#FDE047" />
          <ellipse cx="100" cy="34" rx="4.5" ry="2.2" transform="rotate(8 100 34)" fill="#FDE047" />
          <ellipse cx="96" cy="24" rx="4.2" ry="2" transform="rotate(-14 96 24)" fill="#FDE047" />
        </g>

        {/* Books stack */}
        <g className="cartoon-anim-book">
          <ellipse cx="58" cy="88" rx="42" ry="5.5" fill="#0B5B50" opacity="0.3" />
          {/* Purple bottom book */}
          <rect x="18" y="66" width="66" height="15" rx="4.5" fill="#00796B" />
          <rect x="24" y="70" width="54" height="7" rx="2" fill="#E8F9F1" />
          {/* Warm amber top book */}
          <rect x="23" y="52" width="62" height="14" rx="4.5" fill="#F59E0B" />
          <rect x="29" y="55.5" width="50" height="7" rx="2" fill="#FFFBEB" />

          {/* Rolled Certificate Scroll */}
          <g transform="rotate(-10 74 72)">
            <rect x="44" y="64" width="54" height="16" rx="8" fill={`url(#ch-scroll-${uid})`} stroke="#D6B58E" strokeWidth="1.2" />
            <ellipse cx="48" cy="72" rx="4" ry="7.5" fill="#C9A27B" />
            <rect x="68" y="63.5" width="7" height="17" rx="2" fill="#00796B" />
            <circle cx="71.5" cy="72" r="6.5" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.2" />
            <path d="M69 78 L67.5 86 L71.5 83.5 L75.5 86 L74 78" fill="#E85555" />
            <path
              d="M71.5 68.2 L72.5 70.6 L75.1 70.9 L73.1 72.7 L73.6 75.2 L71.5 73.9 L69.4 75.2 L69.9 72.7 L67.9 70.9 L70.5 70.6 Z"
              fill="#FFFBEB"
            />
          </g>
        </g>

        {/* Graduation Cap */}
        <g className="cartoon-anim-cap">
          <path d="M35 34 V44 C35 48.5 45 52 57 52 C69 52 79 48.5 79 44 V34" fill="#004D40" />
          <polygon points="57,10 92,25 57,39 22,25" fill={`url(#ch-cap-${uid})`} stroke="#80CBC4" strokeWidth="1.2" />
          <path d="M57 24 C74 26 83 32 86 46" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="86" cy="48" r="3" fill="#F59E0B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Hero right 2D animated illustration: Happy student proudly holding up
 * a framed certificate with a golden ribbon medal.
 */
export const GtstCertificateHeroStudentIllustration: React.FC<{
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
          <linearGradient id={`cs-skin-${uid}`} x1="74" y1="22" x2="118" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F5BC96" />
          </linearGradient>
          <linearGradient id={`cs-frame-${uid}`} x1="34" y1="54" x2="96" y2="116" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#19A996" />
          </linearGradient>
        </defs>

        {/* Sparkle rays */}
        <g className="cartoon-anim-sparkle">
          <path d="M12 36 L24 44" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M8 50 L22 52" stroke="#FDE047" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M22 25 L30 35" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        </g>

        <g className="cartoon-anim-book">
          {/* Hair back */}
          <path
            d="M66 44 C66 20 82 10 100 12 C119 14 134 30 134 56 C134 72 128 84 122 92 H72 C66 80 64 62 66 44 Z"
            fill="#004D40"
          />
          <path
            d="M122 36 C138 34 148 48 142 66 C138 76 129 77 125 70 Z"
            fill="#004D40"
          />

          {/* Shoulders & Shirt */}
          <path
            d="M54 122 C56 95 72 80 96 80 C120 80 134 95 138 122 Z"
            fill="#F5FBF8"
          />
          {/* Lavender backpack straps */}
          <path d="M74 84 C70 97 68 109 69 122" stroke="#00897B" strokeWidth="6" strokeLinecap="round" />
          <path d="M118 84 C122 97 124 109 123 122" stroke="#00897B" strokeWidth="6" strokeLinecap="round" />

          {/* Neck */}
          <rect x="90" y="67" width="12" height="14" rx="5" fill="#F2B48C" />

          {/* Face */}
          <ellipse cx="96" cy="46" rx="22" ry="23" fill={`url(#cs-skin-${uid})`} />
          {/* Hair bangs */}
          <path
            d="M74 42 C76 24 88 16 103 18 C114 19 120 28 120 40 C111 33 103 29 95 31 C87 33 81 38 74 42 Z"
            fill="#004D40"
          />
          {/* Eyes & smile */}
          <circle cx="87" cy="45" r="2.7" fill="#172B27" />
          <circle cx="105" cy="45" r="2.7" fill="#172B27" />
          <circle cx="88" cy="44" r="0.9" fill="#FFFFFF" />
          <circle cx="106" cy="44" r="0.9" fill="#FFFFFF" />
          <ellipse cx="82" cy="51" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="110" cy="51" rx="3.8" ry="2.2" fill="#FDA4AF" opacity="0.65" />
          <path d="M89 55 Q96 63 103 55 Z" fill="#C93B6B" />
          <path d="M91 55 H101" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />

          {/* Framed Certificate held in front */}
          <rect x="36" y="56" width="58" height="60" rx="8" fill={`url(#cs-frame-${uid})`} />
          <rect x="41" y="61" width="48" height="50" rx="4.5" fill="#FFFFFF" />
          <rect x="52" y="68" width="26" height="4" rx="2" fill="#00695C" />
          <rect x="47" y="76" width="36" height="3.2" rx="1.6" fill="#B7DFD1" />
          <rect x="47" y="83" width="32" height="3.2" rx="1.6" fill="#B7DFD1" />
          <rect x="47" y="90" width="24" height="3.2" rx="1.6" fill="#E8F9F1" />
          {/* Gold medal seal */}
          <path d="M77 101 L75 113 L80 110 L85 113 L83 101" fill="#00796B" />
          <circle cx="80" cy="96" r="8.5" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.4" />
          <path
            d="M80 91.5 L81.3 94.4 L84.5 94.8 L82.1 96.9 L82.8 100 L80 98.4 L77.2 100 L77.9 96.9 L75.5 94.8 L78.7 94.4 Z"
            fill="#FFFBEB"
          />
          {/* Left & Right hands gripping frame */}
          <ellipse cx="35" cy="94" rx="5.5" ry="6.5" fill={`url(#cs-skin-${uid})`} />
          <ellipse cx="95" cy="96" rx="5.5" ry="6.5" fill={`url(#cs-skin-${uid})`} />
        </g>
      </svg>
    </span>
  );
};

/**
 * 2D cartoon Verified Certificate Plaque with Gold Medal & Green Checkmark
 * for the Certificate Verification & Issuance card.
 */
export const GtstCertificateVerifiedCardIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-[76px] h-[64px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 92 78" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`cv-frame-${uid}`} x1="8" y1="14" x2="78" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#19A996" />
          </linearGradient>
        </defs>
        <g className="cartoon-anim-sparkle">
          <path d="M74 10 L78 4" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M81 17 L88 13" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <g className="cartoon-anim-book">
          <rect x="8" y="16" width="66" height="52" rx="9" fill={`url(#cv-frame-${uid})`} />
          <rect x="13" y="21" width="56" height="42" rx="5.5" fill="#FFFFFF" />
          <rect x="24" y="28" width="32" height="4.5" rx="2.2" fill="#00695C" />
          <rect x="20" y="37" width="38" height="3.2" rx="1.6" fill="#B7DFD1" />
          <rect x="20" y="44" width="30" height="3.2" rx="1.6" fill="#B7DFD1" />
          <rect x="20" y="51" width="22" height="3.2" rx="1.6" fill="#E8F9F1" />
          {/* Ribbon medal */}
          <path d="M55 58 L53 69 L58 66 L63 69 L61 58" fill="#00796B" />
          <circle cx="58" cy="53" r="8" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.4" />
          <path
            d="M58 49 L59.1 51.5 L61.9 51.8 L59.8 53.7 L60.4 56.4 L58 55 L55.6 56.4 L56.2 53.7 L54.1 51.8 L56.9 51.5 Z"
            fill="#FFFBEB"
          />
          {/* Green verified checkmark circle */}
          <circle cx="76" cy="60" r="11" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2.4" />
          <path
            d="M71.5 60.2 L74.6 63.3 L81 56.8"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
};

/**
 * Bottom Certificate Footer Illustration: Soft lavender waves with
 * graduation cap on stacked books beside a framed CERTIFICATE plaque
 * with gold award medal, leaves, and sparkles.
 */
export const GtstCertificateFooterIllustration: React.FC = () => {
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
          <linearGradient id={`cf-wave1-${uid}`} x1="0" y1="30" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CBE8DC" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#B7DFD1" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#CBE8DC" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`cf-wave2-${uid}`} x1="0" y1="60" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A7D9C9" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.82" />
          </linearGradient>
        </defs>
        <path
          d="M0 78 C75 40 160 100 245 72 C325 46 375 56 420 74 L420 132 L0 132 Z"
          fill={`url(#cf-wave1-${uid})`}
        />
        <path
          d="M0 98 C105 68 205 122 315 88 C365 72 396 76 420 86 L420 132 L0 132 Z"
          fill={`url(#cf-wave2-${uid})`}
        />
      </svg>

      <span
        ref={containerRef}
        data-anim-playing={isPlaying ? 'true' : 'false'}
        className={`absolute left-1/2 bottom-1 -translate-x-1/2 w-[238px] h-[118px] flex items-end justify-center ${
          isPlaying ? '' : 'cartoon-paused'
        }`}
      >
        <svg viewBox="0 0 240 120" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`cf-cap-${uid}`} x1="46" y1="16" x2="112" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#269183" />
              <stop offset="100%" stopColor="#14524A" />
            </linearGradient>
            <linearGradient id={`cf-plaque-${uid}`} x1="108" y1="24" x2="196" y2="108" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26A69A" />
              <stop offset="100%" stopColor="#19A895" />
            </linearGradient>
          </defs>

          <ellipse cx="120" cy="110" rx="86" ry="7.5" fill="#00796B" opacity="0.2" />

          {/* Botanical leaves */}
          <path d="M52 102 C35 94 28 80 33 66 C45 73 52 85 55 100 Z" fill="#34D399" />
          <path d="M47 104 C29 100 21 91 23 79 C35 83 43 92 48 102 Z" fill="#10B981" />
          <path d="M188 102 C205 94 212 80 207 66 C195 73 188 85 185 100 Z" fill="#34D399" />
          <path d="M193 104 C211 100 219 91 217 79 C205 83 197 92 192 102 Z" fill="#10B981" />

          {/* Sparkles */}
          <g className="cartoon-anim-sparkle">
            <path d="M180 16 L184 5" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M190 22 L199 15" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
            <path d="M194 31 L204 29" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" />
          </g>

          {/* Stacked Books */}
          <g className="cartoon-anim-book">
            <rect x="44" y="84" width="76" height="18" rx="5" fill="#00796B" />
            <rect x="52" y="89" width="60" height="8" rx="2.5" fill="#E8F9F1" />
            <rect x="50" y="67" width="68" height="17" rx="5" fill="#F59E0B" />
            <rect x="58" y="71.5" width="52" height="8" rx="2.5" fill="#FFFBEB" />
          </g>

          {/* Graduation Cap */}
          <g className="cartoon-anim-cap">
            <path d="M62 42 V52 C62 56 71 59 83 59 C95 59 104 56 104 52 V42" fill="#004D40" />
            <polygon points="83,20 118,34 83,47 48,34" fill={`url(#cf-cap-${uid})`} stroke="#80CBC4" strokeWidth="1.2" />
            <path d="M83 33 C98 35 106 41 109 54" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="109" cy="56" r="3" fill="#F59E0B" />
          </g>

          {/* Framed CERTIFICATE Plaque */}
          <g className="cartoon-anim-book">
            <rect x="108" y="28" width="84" height="78" rx="11" fill={`url(#cf-plaque-${uid})`} />
            <rect x="114" y="34" width="72" height="66" rx="7" fill="#FFFFFF" />
            <text
              x="150"
              y="49"
              textAnchor="middle"
              fill="#004D40"
              fontSize="10.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              CERTIFICATE
            </text>
            <rect x="130" y="55" width="40" height="4" rx="2" fill="#26A69A" />
            <rect x="122" y="64" width="52" height="4" rx="2" fill="#B7DFD1" />
            <rect x="122" y="72" width="44" height="4" rx="2" fill="#B7DFD1" />
            <rect x="122" y="80" width="32" height="4" rx="2" fill="#E8F9F1" />

            {/* Gold Award Medal */}
            <path d="M167 90 L164 106 L172 102 L180 106 L177 90" fill="#00796B" />
            <circle cx="172" cy="84" r="12" fill="#FBBF24" stroke="#FEF08A" strokeWidth="2" />
            <path
              d="M172 77.5 L173.9 81.7 L178.5 82.2 L175.1 85.3 L176 89.8 L172 87.5 L168 89.8 L168.9 85.3 L165.5 82.2 L170.1 81.7 Z"
              fill="#FFFBEB"
            />
          </g>
        </svg>
      </span>
    </div>
  );
};
