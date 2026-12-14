import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

/**
 * Animated 2D cartoon clipboard checklist badge for the Registration hero banner.
 */
export const GtstRegClipboardCartoonIcon: React.FC<{ className?: string }> = ({
  className = 'h-12 w-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
        <defs>
          <linearGradient id={`rc-b-${uid}`} x1="12" y1="9" x2="36" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="23" fill="#FFFFFF" stroke="#E8F9F1" strokeWidth="1.4" />
        <g className="cartoon-anim-book">
          <rect x="13" y="11" width="22" height="27" rx="5" fill={`url(#rc-b-${uid})`} />
          <rect x="15.5" y="14" width="17" height="21.5" rx="3" fill="#F2FBF7" />
          <rect x="19" y="8.5" width="10" height="5" rx="2.5" fill="#00695C" stroke="#FFFFFF" strokeWidth="1.2" />
          {/* Checkmarks & Lines */}
          <path d="M18.2 19.6L19.6 21L22 18.4" stroke="#F59E0B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="24" y="18.8" width="6.2" height="2" rx="1" fill="#26A69A" />
          <path d="M18.2 25L19.6 26.4L22 23.8" stroke="#22C55E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="24" y="24.2" width="6.2" height="2" rx="1" fill="#26A69A" />
          <path d="M18.2 30.4L19.6 31.8L22 29.2" stroke="#00695C" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="24" y="29.6" width="5" height="2" rx="1" fill="#80CBC4" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D success shield with gentle checkmark draw animation & subtle glow
 * for the Registration Complete status card.
 */
export const GtstRegSuccessShieldIcon: React.FC<{
  confirmed: boolean;
  className?: string;
}> = ({ confirmed, className = 'h-12 w-12' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 52 52" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id={`rs-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={confirmed ? '#22C55E' : '#00695C'} stopOpacity="0.34" />
            <stop offset="100%" stopColor={confirmed ? '#22C55E' : '#00695C'} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rs-sh-${uid}`} x1="12" y1="8" x2="40" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={confirmed ? '#4ADE80' : '#26A69A'} />
            <stop offset="55%" stopColor={confirmed ? '#22C55E' : '#00695C'} />
            <stop offset="100%" stopColor={confirmed ? '#15803D' : '#004D40'} />
          </linearGradient>
        </defs>

        {/* Soft Ambient Glow */}
        <circle cx="26" cy="27" r="22" fill={`url(#rs-glow-${uid})`} className="gtst-soft-pulse" />

        {/* Subtle Celebration Rays (when confirmed) */}
        {confirmed && (
          <g className="cartoon-anim-sparkle" strokeLinecap="round" strokeWidth="2.1">
            <path d="M12 12L8.5 8.5" stroke="#F59E0B" />
            <path d="M40 12L43.5 8.5" stroke="#F59E0B" />
            <path d="M7.5 23H4" stroke="#FB923C" />
            <path d="M44.5 23H48" stroke="#FB923C" />
            <circle cx="26" cy="5.5" r="1.8" fill="#00897B" />
          </g>
        )}

        {/* 2D Shield Body */}
        <g className="gtst-icon-breathe">
          <path
            d="M26 9.5L40.5 15V26.2C40.5 34.4 34.4 40.8 26 43.5C17.6 40.8 11.5 34.4 11.5 26.2V15L26 9.5Z"
            fill={`url(#rs-sh-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M26 12.2L37.8 16.7V25.8C37.8 32.5 32.8 37.8 26 40.2"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {confirmed ? (
            <path
              d="M19.5 26.8L24.2 31.5L33.2 21.8"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="gtst-check-draw"
            />
          ) : (
            <>
              <circle cx="26" cy="26.5" r="6.5" stroke="#FFFFFF" strokeWidth="2.2" />
              <path d="M26 23V26.8L28.8 28.4" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D verified clipboard icon for Enrollment Confirmation section header.
 */
export const GtstRegConfirmClipboardIcon: React.FC<{ className?: string }> = ({
  className = 'h-11 w-11',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 44 44" fill="none" className="w-full h-full">
        <defs>
          <linearGradient id={`rcc-bg-${uid}`} x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2FBF7" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`rcc-fg-${uid}`} x1="12" y1="10" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <circle cx="22" cy="22" r="21" fill={`url(#rcc-bg-${uid})`} stroke="#E8F9F1" strokeWidth="1.2" />
        <g className="gtst-icon-breathe">
          <rect x="12.5" y="11" width="18" height="22" rx="4" fill="#FFFFFF" stroke={`url(#rcc-fg-${uid})`} strokeWidth="1.8" />
          <rect x="17" y="8.8" width="9" height="4" rx="2" fill="#00695C" />
          <rect x="16" y="16.5" width="11" height="2.2" rx="1.1" fill="#00897B" />
          <rect x="16" y="21" width="8" height="2.2" rx="1.1" fill="#80CBC4" />
          <rect x="16" y="25.5" width="7" height="2.2" rx="1.1" fill="#80CBC4" />
          <circle cx="30.5" cy="30.5" r="5.5" fill="#00695C" stroke="#F2FBF7" strokeWidth="1.6" />
          <path d="M28.3 30.5L29.8 32L32.8 29" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D payment card icon with gentle pulse for Payment Status tile.
 */
export const GtstRegPaymentCardIcon: React.FC<{
  paid: boolean;
  className?: string;
}> = ({ paid, className = 'h-9 w-9' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`rounded-full border flex items-center justify-center shrink-0 shadow-[0_4px_12px_-6px_rgba(0,105,92,0.28)] ${
        paid
          ? 'bg-[#EDF5FF] border-[#D3E5FF]'
          : 'bg-[#F2FBF7] border-[#E8F9F1]'
      } ${isPlaying ? '' : 'cartoon-paused'} ${className}`}
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5 overflow-visible">
        <defs>
          <linearGradient id={`rpc-g-${uid}`} x1="4" y1="6" x2="24" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>
        <g className={paid ? 'gtst-soft-pulse' : 'gtst-icon-breathe'}>
          <rect x="4" y="7" width="20" height="14" rx="3.2" fill="#FFFFFF" stroke={`url(#rpc-g-${uid})`} strokeWidth="1.9" />
          <rect x="4" y="10.2" width="20" height="3.2" fill={`url(#rpc-g-${uid})`} />
          <rect x="7" y="15.8" width="5.5" height="2.4" rx="1" fill="#F59E0B" />
          <rect x="14.5" y="16.2" width="6.2" height="1.6" rx="0.8" fill="#80CBC4" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D Hall Ticket icon with subtle movement for the primary View Hall Ticket button.
 */
export const GtstRegTicketIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg
    viewBox="0 0 28 24"
    fill="none"
    aria-hidden="true"
    className={`gtst-ticket-nudge shrink-0 ${className}`}
  >
    <path
      d="M3 6.2C3 4.4 4.4 3 6.2 3H21.8C23.6 3 25 4.4 25 6.2V9.2C23.4 9.2 22.2 10.4 22.2 12C22.2 13.6 23.4 14.8 25 14.8V17.8C25 19.6 23.6 21 21.8 21H6.2C4.4 21 3 19.6 3 17.8V14.8C4.6 14.8 5.8 13.6 5.8 12C5.8 10.4 4.6 9.2 3 9.2V6.2Z"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <line x1="16.5" y1="5.5" x2="16.5" y2="18.5" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.6" strokeDasharray="2.2 2.2" />
    <circle cx="11.2" cy="12" r="2.2" fill="currentColor" />
  </svg>
);

/**
 * Soft decorative lavender gradient waves anchored behind the bottom of the
 * Registration screen cleanly above the fixed bottom navigation bar.
 */
export const GtstRegBottomWaves: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <span
      aria-hidden="true"
      className={`block pointer-events-none select-none overflow-hidden -mx-4 sm:-mx-5 -mb-8 w-[calc(100%+2rem)] sm:w-[calc(100%+2.5rem)] pt-2 ${className}`}
    >
      <svg
        viewBox="0 0 440 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id={`rw-1-${uid}`} x1="0" y1="0" x2="440" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8F9F1" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#B7DFD1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`rw-2-${uid}`} x1="0" y1="20" x2="440" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B7DFD1" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#E8F9F1" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M0 36C66 12 138 50 226 30C310 10 378 0 440 16V76H0V36Z"
          fill={`url(#rw-1-${uid})`}
        />
        <path
          d="M0 52C82 32 162 64 260 54C338 46 392 26 440 36V76H0V52Z"
          fill={`url(#rw-2-${uid})`}
        />
      </svg>
    </span>
  );
};
