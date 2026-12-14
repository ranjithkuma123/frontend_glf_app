import React, { useId } from 'react';
import { useViewportAnimation } from './useViewportAnimation.ts';
import type { CartoonIconProps } from './ProgramsCartoonIcon.tsx';

/**
 * csr-cartoon
 * Premium 2D animated cartoon community & social impact illustration:
 * - Soft Mint (#DDF8EC) & Emerald (#10B981) organic backdrop & swaying leaves
 * - Diverse joyful community figures (Violet, Amber, Royal Blue)
 * - Caring cradling hands & gently floating Rose-Pink heart
 * - Subtle floating motion & supporting sparkles
 */
export const CsrCartoonIcon: React.FC<CartoonIconProps> = ({ className = '' }) => {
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
          <radialGradient id={`csr-blob-${uid}`} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#C8F5E0" />
            <stop offset="70%" stopColor="#DDF8EC" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F0FDF7" stopOpacity="0.25" />
          </radialGradient>
          <linearGradient id={`csr-center-${uid}`} x1="42" y1="32" x2="70" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="55%" stopColor="#00695C" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`csr-left-${uid}`} x1="22" y1="42" x2="46" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id={`csr-right-${uid}`} x1="66" y1="42" x2="90" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`csr-heart-${uid}`} x1="46" y1="10" x2="66" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8585" />
            <stop offset="55%" stopColor="#FF6B6B" />
            <stop offset="100%" stopColor="#E85555" />
          </linearGradient>
          <linearGradient id={`csr-hand-${uid}`} x1="22" y1="68" x2="90" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE4D6" />
            <stop offset="55%" stopColor="#FBC9B4" />
            <stop offset="100%" stopColor="#F3AA8E" />
          </linearGradient>
          <linearGradient id={`csr-leaf-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <filter id={`csr-shadow-${uid}`} x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="4.5" stdDeviation="3.2" floodColor="#10B981" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Soft Mint Organic Backdrop */}
        <path
          d="M16 55C16 32 34 15 57 14C81 13 96 30 96 54C96 77 79 92 56 92C32 92 16 78 16 55Z"
          fill={`url(#csr-blob-${uid})`}
        />

        {/* Floor shadow */}
        <ellipse cx="56" cy="91" rx="31" ry="4.8" fill="#10B981" fillOpacity="0.18" />

        {/* Subtle Swaying Emerald Community Leaves Left & Right */}
        <g className="cartoon-anim-leaf-left">
          <path
            d="M27 72C18 68 13 59 15 52C22 53 29 61 29 70Z"
            fill={`url(#csr-leaf-${uid})`}
            stroke="#059669"
            strokeWidth="1.1"
          />
          <path
            d="M25 75C16 75 10 70 9 64C15 63 22 67 25 73Z"
            fill="#34D399"
            stroke="#059669"
            strokeWidth="1"
          />
        </g>

        <g className="cartoon-anim-leaf-right">
          <path
            d="M85 72C94 68 99 59 97 52C90 53 83 61 83 70Z"
            fill={`url(#csr-leaf-${uid})`}
            stroke="#059669"
            strokeWidth="1.1"
          />
          <path
            d="M87 75C96 75 102 70 103 64C97 63 90 67 87 73Z"
            fill="#34D399"
            stroke="#059669"
            strokeWidth="1"
          />
        </g>

        {/* Animated Floating Diverse Community Figures */}
        <g className="cartoon-anim-figures" filter={`url(#csr-shadow-${uid})`}>
          {/* Left Community Figure (Soft Amber) */}
          <circle cx="34.5" cy="49" r="6.8" fill={`url(#csr-left-${uid})`} stroke="#D97706" strokeWidth="1.2" />
          <circle cx="32.8" cy="47" r="1.8" fill="#FFFFFF" fillOpacity="0.45" />
          <path
            d="M24 55C26 53.2 29 53.5 31 56L35 60.5L43 56.5C45 55.5 47.2 57.2 46.8 59.5L44.5 76H30.5L26 62.5C24.8 59.2 22.8 56.2 24 55Z"
            fill={`url(#csr-left-${uid})`}
            stroke="#D97706"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Right Community Figure (Aqua Cyan & Royal Blue) */}
          <circle cx="77.5" cy="49" r="6.8" fill={`url(#csr-right-${uid})`} stroke="#1D4ED8" strokeWidth="1.2" />
          <circle cx="75.8" cy="47" r="1.8" fill="#FFFFFF" fillOpacity="0.45" />
          <path
            d="M88 55C86 53.2 83 53.5 81 56L77 60.5L69 56.5C67 55.5 64.8 57.2 65.2 59.5L67.5 76H81.5L86 62.5C87.2 59.2 89.2 56.2 88 55Z"
            fill={`url(#csr-right-${uid})`}
            stroke="#1D4ED8"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Center Leader Figure (Royal Violet) */}
          <circle cx="56" cy="41.5" r="8.2" fill={`url(#csr-center-${uid})`} stroke="#004D40" strokeWidth="1.3" />
          <circle cx="53.5" cy="39" r="2.2" fill="#FFFFFF" fillOpacity="0.45" />
          <path
            d="M39.5 40.5C41.2 39 43.8 39.2 45.2 41.2L51 49.5H61L66.8 41.2C68.2 39.2 70.8 39 72.5 40.5C74 42 74 44.5 72.4 46.4L65 56V78H47V56L39.6 46.4C38 44.5 38 42 39.5 40.5Z"
            fill={`url(#csr-center-${uid})`}
            stroke="#004D40"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </g>

        {/* Supporting Cradling Hands */}
        <g filter={`url(#csr-shadow-${uid})`}>
          <path
            d="M22 72.5C24 70.2 27.5 70.5 30 72.2L47 78.2C51.5 79.8 55 82.5 55.5 87.5C55.5 88.8 54.4 89.8 53 89.8H43.5C37.5 89.8 32 87.5 27.5 83.2L22 77.5C20.5 76 20.5 74 22 72.5Z"
            fill={`url(#csr-hand-${uid})`}
            stroke="#DF8C6F"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M90 72.5C88 70.2 84.5 70.5 82 72.2L65 78.2C60.5 79.8 57 82.5 56.5 87.5C56.5 88.8 57.6 89.8 59 89.8H68.5C74.5 89.8 80 87.5 84.5 83.2L90 77.5C91.5 76 91.5 74 90 72.5Z"
            fill={`url(#csr-hand-${uid})`}
            stroke="#DF8C6F"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>

        {/* Gently Floating Rose-Pink Heart Emblem */}
        <g className="cartoon-anim-heart" filter={`url(#csr-shadow-${uid})`}>
          <path
            d="M56 29.8C56 29.8 45.5 23.2 45.5 16.5C45.5 13 48.2 10.5 51.4 10.5C53.6 10.5 55.2 11.8 56 13.4C56.8 11.8 58.4 10.5 60.6 10.5C63.8 10.5 66.5 13 66.5 16.5C66.5 23.2 56 29.8 56 29.8Z"
            fill={`url(#csr-heart-${uid})`}
            stroke="#C93B3B"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="51" cy="15.2" r="2" fill="#FFFFFF" fillOpacity="0.55" />
        </g>

        {/* Supporting Amber & Emerald Sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M27 28L33 32" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M33 21L36 27" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M85 28L79 32" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M79 21L76 27" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};
