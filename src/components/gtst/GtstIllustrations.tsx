import React from 'react';
import type { GtstBenefitItem } from '../../data/gtst.ts';

/**
 * Minimalist pastel-lavender and violet geometric illustrations crafted
 * exclusively with the GTST+ colour palette (#00695C, #26A69A, #E8F9F1, #FFFFFF).
 */

export const GtstHeroIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 112 112"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <rect x="10" y="14" width="92" height="84" rx="22" fill="white" fillOpacity="0.14" />
    <rect x="22" y="24" width="54" height="64" rx="12" fill="white" fillOpacity="0.94" />
    <rect x="31" y="36" width="32" height="5" rx="2.5" fill="#00695C" fillOpacity="0.85" />
    <rect x="31" y="47" width="24" height="4" rx="2" fill="#26A69A" />
    <rect x="31" y="56" width="36" height="4" rx="2" fill="#E8F9F1" />
    <rect x="31" y="65" width="28" height="4" rx="2" fill="#E8F9F1" />
    <circle cx="77" cy="68" r="19" fill="#E8F9F1" />
    <circle cx="77" cy="68" r="13.5" fill="#00695C" />
    <path
      d="M71.5 68.2L75.2 71.8L82.8 64.2"
      stroke="white"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M77 25L79.2 30.8L85 33L79.2 35.2L77 41L74.8 35.2L69 33L74.8 30.8L77 25Z"
      fill="#E8F9F1"
    />
  </svg>
);

export const GtstBenefitIllustration: React.FC<{
  kind: GtstBenefitItem['illustrationKey'];
}> = ({ kind }) => {
  switch (kind) {
    case 'talent':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-11 w-11">
          <rect width="48" height="48" rx="16" fill="#E8F9F1" />
          <path
            d="M24 11L27.1 19.2L35.5 22L27.1 24.8L24 33L20.9 24.8L12.5 22L20.9 19.2L24 11Z"
            fill="#00695C"
          />
          <circle cx="34.5" cy="14.5" r="2.5" fill="#26A69A" />
          <circle cx="14.5" cy="33.5" r="2" fill="#26A69A" />
        </svg>
      );
    case 'scholarship':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-11 w-11">
          <rect width="48" height="48" rx="16" fill="#E8F9F1" />
          <path
            d="M17 15H31V22C31 25.866 27.866 29 24 29C20.134 29 17 25.866 17 22V15Z"
            fill="#00695C"
          />
          <path
            d="M17 17H13.5C13.5 20.5 14.8 22.8 17 23.2M31 17H34.5C34.5 20.5 33.2 22.8 31 23.2"
            stroke="#26A69A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="22" y="28.5" width="4" height="5" rx="1.5" fill="#26A69A" />
          <rect x="18" y="33" width="12" height="3" rx="1.5" fill="#00695C" />
        </svg>
      );
    case 'assessment':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-11 w-11">
          <rect width="48" height="48" rx="16" fill="#E8F9F1" />
          <rect x="14" y="13" width="20" height="23" rx="5" fill="#FFFFFF" />
          <rect x="18" y="18" width="12" height="2.6" rx="1.3" fill="#26A69A" />
          <rect x="18" y="23" width="8" height="2.6" rx="1.3" fill="#26A69A" />
          <circle cx="30" cy="30" r="6" fill="#00695C" />
          <path
            d="M27.6 30L29.2 31.6L32.6 28.2"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'development':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-11 w-11">
          <rect width="48" height="48" rx="16" fill="#E8F9F1" />
          <rect x="13" y="27" width="5" height="8" rx="2.5" fill="#26A69A" />
          <rect x="21.5" y="21" width="5" height="14" rx="2.5" fill="#26A69A" />
          <rect x="30" y="15" width="5" height="20" rx="2.5" fill="#00695C" />
          <path
            d="M15 21L23 15L32 12"
            stroke="#00695C"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
