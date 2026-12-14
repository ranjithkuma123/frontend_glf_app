import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * Animated 2D cartoon payment receipt with green success checkmark (or violet clock
 * when payment is not yet confirmed) and gentle radiating sparkles.
 * Uses GPU-composited animations with viewport pausing & reduced-motion support.
 */
export const GtstPaymentReceiptIllustration: React.FC<{
  confirmed: boolean;
  className?: string;
}> = ({ confirmed, className = 'w-[96px] h-[72px]' }) => {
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
        viewBox="0 0 116 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`pr-paper-${uid}`} x1="28" y1="8" x2="86" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F2FBF7" />
            <stop offset="100%" stopColor="#B7DFD1" />
          </linearGradient>
          <linearGradient id={`pr-curl-${uid}`} x1="22" y1="62" x2="78" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8F9F1" />
            <stop offset="100%" stopColor="#B7DFD1" />
          </linearGradient>
          <linearGradient id={`pr-ok-${uid}`} x1="60" y1="36" x2="86" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="55%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id={`pr-pend-${uid}`} x1="60" y1="36" x2="86" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <filter id={`pr-sh-${uid}`} x="-20%" y="-20%" width="145%" height="145%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#172B27" floodOpacity="0.34" />
          </filter>
        </defs>

        {/* Celebration rays */}
        <g className="cartoon-anim-sparkle" strokeLinecap="round">
          <path d="M18 32L9 26" stroke="#FBBF24" strokeWidth="2.4" />
          <path d="M16 44L7 44" stroke="#FDE047" strokeWidth="2.2" />
          <path d="M19 56L11 61" stroke="#F59E0B" strokeWidth="2.2" />
          <path d="M96 34L105 29" stroke="#FBBF24" strokeWidth="2.4" />
          <path d="M99 46L108 46" stroke="#FDE047" strokeWidth="2.2" />
          <path d="M96 58L104 63" stroke="#F59E0B" strokeWidth="2.2" />
          <circle cx="24" cy="18" r="2.2" fill="#FDE047" />
          <circle cx="94" cy="17" r="2.1" fill="#CBE8DC" />
        </g>

        {/* Tilted Paper Receipt */}
        <g className="cartoon-anim-book" filter={`url(#pr-sh-${uid})`}>
          {/* Back shadow fold */}
          <path
            d="M27 63C27 59 31 56 36 56H74C78 56 80 60 77 65C74 70 69 74 63 74H31C26 74 24 68 27 63Z"
            fill={`url(#pr-curl-${uid})`}
          />
          {/* Main receipt sheet */}
          <path
            d="M42 10H88C91.5 10 94 13 93 16.5L80 65C78.8 69.5 74.8 72.5 70 72.5H31C35.5 72.5 39 69.5 40.2 65L51 16.5C51.6 13 48.2 10 42 10Z"
            fill={`url(#pr-paper-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          {/* Top curved lip */}
          <path
            d="M45 10H88C91.2 10 93.4 12.6 92.6 15.8L91.2 21H42.5L45 10Z"
            fill="#E8F9F1"
            fillOpacity="0.65"
          />
          {/* Receipt Lines */}
          <rect x="49" y="21" width="32" height="3.2" rx="1.6" fill="#80CBC4" />
          <rect x="47" y="29" width="28" height="3" rx="1.5" fill="#B7DFD1" />
          <rect x="45" y="37" width="24" height="3" rx="1.5" fill="#B7DFD1" />
          <rect x="43" y="45" width="18" height="3" rx="1.5" fill="#80CBC4" />
          <rect x="41" y="54" width="16" height="3.2" rx="1.6" fill="#26A69A" />
        </g>

        {/* Checkmark / Pending Medallion */}
        <g className="gtst-soft-pulse">
          <circle
            cx="72"
            cy="49"
            r="14.5"
            fill={confirmed ? `url(#pr-ok-${uid})` : `url(#pr-pend-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="2.4"
          />
          {confirmed ? (
            <path
              d="M65.8 49.2L70 53.4L78.4 44.8"
              stroke="#FFFFFF"
              strokeWidth="3.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="gtst-check-draw"
            />
          ) : (
            <path
              d="M72 42.8V49.2L76.4 51.6"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D cartoon checklist clipboard with pencil & leaves for Application Details card header.
 */
export const GtstAppChecklistIllustration: React.FC<{ className?: string }> = ({
  className = 'w-[86px] h-[64px]',
}) => {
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
        viewBox="0 0 104 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`ac-board-${uid}`} x1="26" y1="10" x2="72" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`ac-pen-${uid}`} x1="68" y1="18" x2="88" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
          <linearGradient id={`ac-leaf-${uid}`} x1="8" y1="30" x2="28" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>

        {/* Left decorative botanical leaves */}
        <g className="cartoon-anim-leaf-left">
          <path d="M26 60C16 54 11 43 13 33C22 36 27 46 26 60Z" fill={`url(#ac-leaf-${uid})`} />
          <path d="M25 60C15 58 8 52 7 45C15 44 22 50 25 60Z" fill="#10B981" fillOpacity="0.82" />
        </g>

        {/* Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M90 22L91.6 25.4L95 27L91.6 28.6L90 32L88.4 28.6L85 27L88.4 25.4L90 22Z" fill="#60A5FA" />
          <circle cx="19" cy="22" r="2.2" fill="#26A69A" />
          <circle cx="94" cy="43" r="2" fill="#FBBF24" />
        </g>

        {/* Tilted Clipboard */}
        <g transform="rotate(6 52 38)" className="cartoon-anim-book">
          <rect x="27" y="11" width="44" height="54" rx="9" fill={`url(#ac-board-${uid})`} />
          <rect x="31.5" y="16" width="35" height="44" rx="5.5" fill="#FFFFFF" />
          {/* Metal Clip */}
          <rect x="40" y="6.5" width="18" height="9" rx="4.5" fill="#00796B" stroke="#CBE8DC" strokeWidth="1.5" />
          <circle cx="49" cy="10.5" r="2" fill="#FFFFFF" />

          {/* Check rows */}
          <path d="M36 27.5L38.3 29.8L42.5 25" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="46" y="26.2" width="15" height="3" rx="1.5" fill="#80CBC4" />

          <path d="M36 38.5L38.3 40.8L42.5 36" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="46" y="37.2" width="16" height="3" rx="1.5" fill="#B7DFD1" />

          <path d="M36 49.5L38.3 51.8L42.5 47" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="46" y="48.2" width="13" height="3" rx="1.5" fill="#B7DFD1" />
        </g>

        {/* Pencil leaning on the right */}
        <g className="cartoon-anim-cap" transform="rotate(24 76 42)">
          <rect x="72" y="18" width="9" height="38" rx="3" fill={`url(#ac-pen-${uid})`} />
          <rect x="72" y="18" width="9" height="6" rx="2.5" fill="#FF8585" />
          <rect x="72" y="23.5" width="9" height="3" fill="#E2E8F0" />
          <polygon points="72,56 81,56 76.5,64" fill="#FDE68A" />
          <polygon points="74.8,61 78.2,61 76.5,64" fill="#334155" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D cartoon violet payment card + stacked golden coins for Payment Details card header.
 */
export const GtstPaymentCardCoinsIllustration: React.FC<{ className?: string }> = ({
  className = 'w-[96px] h-[60px]',
}) => {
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
        viewBox="0 0 116 70"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`pcc-card-${uid}`} x1="18" y1="12" x2="88" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`pcc-gold-${uid}`} x1="66" y1="24" x2="104" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        {/* Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M11 22L13 26.2L17.2 28.2L13 30.2L11 34.4L9 30.2L4.8 28.2L9 26.2L11 22Z" fill="#FBBF24" />
          <path d="M105 14L106.5 17.5L110 19L106.5 20.5L105 24L103.5 20.5L100 19L103.5 17.5L105 14Z" fill="#F59E0B" />
          <circle cx="15" cy="45" r="2.2" fill="#F59E0B" />
        </g>

        {/* Tilted Purple Payment Card */}
        <g transform="rotate(-7 54 34)" className="cartoon-anim-book">
          <rect x="20" y="13" width="66" height="42" rx="8.5" fill={`url(#pcc-card-${uid})`} />
          <rect x="20" y="21" width="66" height="7.5" fill="#003B31" fillOpacity="0.48" />
          <rect x="27" y="34" width="12" height="8.5" rx="2" fill="#FDE047" />
          <rect x="44" y="36" width="22" height="3" rx="1.5" fill="#E8F9F1" fillOpacity="0.72" />
          <rect x="27" y="46" width="32" height="2.6" rx="1.3" fill="#B7DFD1" fillOpacity="0.55" />
        </g>

        {/* Stacked Golden Coins */}
        <g className="cartoon-anim-cap">
          {/* Taller right stack */}
          <rect x="81" y="47" width="24" height="6.5" rx="3.2" fill="#D97706" />
          <ellipse cx="93" cy="47" rx="12" ry="3.8" fill="#F59E0B" />
          <rect x="81" y="41" width="24" height="6.5" rx="3.2" fill="#EAB308" />
          <ellipse cx="93" cy="41" rx="12" ry="3.8" fill="#FBBF24" />
          <rect x="81" y="35" width="24" height="6.5" rx="3.2" fill="#F59E0B" />
          <ellipse cx="93" cy="35" rx="12" ry="3.8" fill={`url(#pcc-gold-${uid})`} />
          <rect x="81" y="29" width="24" height="6.5" rx="3.2" fill="#F59E0B" />
          <ellipse cx="93" cy="29" rx="12" ry="3.8" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1" />

          {/* Shorter front-left stack */}
          <rect x="64" y="51" width="24" height="6.5" rx="3.2" fill="#D97706" />
          <ellipse cx="76" cy="51" rx="12" ry="3.8" fill="#F59E0B" />
          <rect x="64" y="45" width="24" height="6.5" rx="3.2" fill="#EAB308" />
          <ellipse cx="76" cy="45" rx="12" ry="3.8" fill="#FDE047" stroke="#F59E0B" strokeWidth="1" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D cartoon target/bullseye icon for the Next Steps card header.
 */
export const GtstTargetCartoonIcon: React.FC<{ className?: string }> = ({
  className = 'h-10 w-10',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 36 36" fill="none" className="h-6 w-6 overflow-visible">
        <defs>
          <linearGradient id={`tg-v-${uid}`} x1="6" y1="6" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <g className="gtst-icon-breathe">
          <circle cx="17.5" cy="18.5" r="11" stroke={`url(#tg-v-${uid})`} strokeWidth="2.4" fill="#FFFFFF" />
          <circle cx="17.5" cy="18.5" r="6.6" stroke="#00796B" strokeWidth="2.2" fill="#F2FBF7" />
          <circle cx="17.5" cy="18.5" r="2.6" fill="#00695C" />
          {/* Arrow dart */}
          <path d="M18.5 17.5L28 8" stroke="#FF6B6B" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M24.5 7.5H28.5V11.5" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D coin-stack medallion icon for the Amount Paid tile.
 */
export const GtstCoinsFieldIcon: React.FC<{ className?: string }> = ({
  className = 'h-9 w-9',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`rounded-full bg-[#E8F9F1] border border-[#E8F9F1] flex items-center justify-center shrink-0 shadow-[0_4px_12px_-6px_rgba(0,105,92,0.28)] ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5 overflow-visible">
        <defs>
          <linearGradient id={`cf-v-${uid}`} x1="5" y1="6" x2="23" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <g className="gtst-icon-breathe">
          <ellipse cx="11.5" cy="10" rx="5.5" ry="2.5" stroke={`url(#cf-v-${uid})`} strokeWidth="1.9" fill="#FFFFFF" />
          <path d="M6 10V14C6 15.4 8.5 16.5 11.5 16.5C14.5 16.5 17 15.4 17 14V10" stroke={`url(#cf-v-${uid})`} strokeWidth="1.9" />
          <path d="M6 14V18C6 19.4 8.5 20.5 11.5 20.5C14.5 20.5 17 19.4 17 18V14" stroke={`url(#cf-v-${uid})`} strokeWidth="1.9" />
          <ellipse cx="18" cy="15.5" rx="4.5" ry="2" fill="#E8F9F1" stroke="#00695C" strokeWidth="1.7" />
          <path d="M13.5 15.5V19.5C13.5 20.6 15.5 21.5 18 21.5C20.5 21.5 22.5 20.6 22.5 19.5V15.5" stroke="#00695C" strokeWidth="1.7" />
        </g>
      </svg>
    </span>
  );
};
