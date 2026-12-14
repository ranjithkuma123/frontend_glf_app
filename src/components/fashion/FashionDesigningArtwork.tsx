import React, { useId } from 'react';
import { useViewportAnimation } from '../home/icons/useViewportAnimation.ts';

interface ArtworkProps {
  className?: string;
}

/**
 * Animated 2D cartoon sewing machine with colourful thread spools, golden measuring tape,
 * and tailor scissors — displayed on the right side of the About the Program card.
 */
export const FashionAboutSewingIllustration: React.FC<ArtworkProps> = ({
  className = 'w-[116px] h-[90px]',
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
      <svg viewBox="0 0 152 114" className="w-full h-full" fill="none">
        <defs>
          <linearGradient id={`fash-mach-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E8F9F1" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`fash-fabric-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`fash-spool-pink-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E83E9B" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>

        {/* Flowing violet fabric drape under machine */}
        <path
          d="M28 96c22-14 54-16 86-12 18 2 28 8 32 16-24 10-76 12-118-4Z"
          fill={`url(#fash-fabric-${uid})`}
          opacity="0.92"
        />
        <path
          d="M52 94c26-7 56-6 82 2-18 8-54 8-82-2Z"
          fill="#26A69A"
          opacity="0.45"
        />

        {/* Sewing machine body */}
        <g transform="translate(36 10)">
          <g className="cartoon-anim-book">
            {/* Top spool pin + mini violet spool */}
            <rect x="64" y="0" width="4" height="10" rx="2" fill="#00695C" />
            <rect x="60" y="2" width="12" height="7" rx="2.5" fill="#E83E9B" />

            {/* Main upper arm & right column */}
            <path
              d="M12 18c0-6 5-10 11-10h54c11 0 18 8 18 19v39H8c-5 0-8-3-8-8v-2c0-5 4-9 9-9h49V31H24v8c0 4-3 7-7 7h-3c-2 0-2-2-2-4V18Z"
              fill={`url(#fash-mach-${uid})`}
              stroke="#80CBC4"
              strokeWidth="1.8"
            />

            {/* Decorative violet stripe */}
            <rect x="26" y="15" width="44" height="5" rx="2.5" fill="#E8F9F1" />

            {/* Hand wheel on right */}
            <ellipse cx="97" cy="27" rx="5.5" ry="12" fill="#00796B" />
            <ellipse cx="98.5" cy="27" rx="2.5" ry="7" fill="#80CBC4" />

            {/* Stitch dial */}
            <circle cx="77" cy="36" r="8" fill="#E8F9F1" stroke="#00897B" strokeWidth="2" />
            <circle cx="77" cy="36" r="3" fill="#00695C" />

            {/* Needle bar & presser foot */}
            <rect x="17" y="45" width="3" height="13" rx="1.5" fill="#64748B" />
            <path d="M14 58h9" stroke="#00695C" strokeWidth="2.5" strokeLinecap="round" />

            {/* Machine base accent */}
            <rect x="6" y="61" width="84" height="6" rx="3" fill="#00695C" opacity="0.2" />
          </g>
        </g>

        {/* Thread spools on left */}
        <g transform="translate(14 48)">
          <g className="cartoon-anim-cap">
            {/* Pink tall spool */}
            <rect x="4" y="6" width="18" height="30" rx="3" fill={`url(#fash-spool-pink-${uid})`} />
            <rect x="2" y="3" width="22" height="4.5" rx="2" fill="#BE185D" />
            <rect x="2" y="35" width="22" height="4.5" rx="2" fill="#BE185D" />
            <line x1="6" y1="14" x2="20" y2="14" stroke="#FBCFE8" strokeWidth="1.2" opacity="0.7" />
            <line x1="6" y1="22" x2="20" y2="22" stroke="#FBCFE8" strokeWidth="1.2" opacity="0.7" />

            {/* Violet spool */}
            <rect x="26" y="14" width="16" height="24" rx="3" fill="#00695C" />
            <rect x="24" y="11" width="20" height="4" rx="2" fill="#004D40" />
            <rect x="24" y="37" width="20" height="4" rx="2" fill="#004D40" />
            <line x1="28" y1="21" x2="40" y2="21" stroke="#B7DFD1" strokeWidth="1.2" opacity="0.75" />
            <line x1="28" y1="28" x2="40" y2="28" stroke="#B7DFD1" strokeWidth="1.2" opacity="0.75" />
          </g>
        </g>

        {/* Curly measuring tape along bottom */}
        <path
          d="M12 88c14 10 34 10 48 0 12-8 28-8 42 1 8 5 18 6 26 2"
          stroke="#FACC15"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M16 90l2-2m9 4l1-3m10 3l0-3m10 1l-1-3m12-2l2-3m12-4l1-3m12 0l0-3m11 4l-1-3m11 5l1-3"
          stroke="#854D0E"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Sparkle */}
        <g className="cartoon-anim-sparkle">
          <path d="M22 24l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2 2-4.5Z" fill="#E83E9B" />
          <circle cx="136" cy="20" r="2.5" fill="#00897B" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Animated 2D fashion icon badge for the 4 Key Focus Area cards.
 */
export const FashionFocusIcon: React.FC<{
  kind: 'creativity' | 'skills' | 'garment' | 'expression';
  className?: string;
}> = ({ kind, className = 'w-11 h-11' }) => {
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      {kind === 'creativity' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
          <circle cx="24" cy="24" r="22" fill="#FFE7F2" />
          <g className="cartoon-anim-book">
            {/* Dress form / garment sketch */}
            <path
              d="M24 9v4M20 14h8l-1.5 6.5c3.5 3.5 6.5 9 7.5 14.5H14c1-5.5 4-11 7.5-14.5L20 14Z"
              fill="#F472B6"
              stroke="#9D174D"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M18.5 21.5h11" stroke="#FFF1F7" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="24" cy="11" r="2" fill="#00695C" />
          </g>
          <path
            d="M36 12l1.2 2.4 2.4 1.2-2.4 1.2-1.2 2.4-1.2-2.4-2.4-1.2 2.4-1.2 1.2-2.4Z"
            fill="#00695C"
            className="cartoon-anim-sparkle"
          />
        </svg>
      )}

      {kind === 'skills' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
          <circle cx="24" cy="24" r="22" fill="#E6F5F3" />
          <g className="cartoon-anim-cap">
            {/* Tailor scissors + design pencil */}
            <path d="M17 15l14 16M31 15L17 31" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="16" cy="33" r="4" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.2" />
            <circle cx="32" cy="33" r="4" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.2" />
            <circle cx="24" cy="23" r="2" fill="#00695C" />
          </g>
        </svg>
      )}

      {kind === 'garment' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
          <circle cx="24" cy="24" r="22" fill="#F2FBF7" />
          <g className="cartoon-anim-book">
            {/* Folded colourful fabric swatches stack */}
            <rect x="11" y="27" width="26" height="8" rx="4" fill="#00695C" />
            <rect x="14" y="29.5" width="18" height="3" rx="1.5" fill="#B7DFD1" />
            <rect x="12" y="20" width="24" height="8" rx="4" fill="#E83E9B" />
            <rect x="15" y="22.5" width="16" height="3" rx="1.5" fill="#FCE7F3" />
            <rect x="13" y="13" width="22" height="8" rx="4" fill="#3B82F6" />
            <rect x="16" y="15.5" width="14" height="3" rx="1.5" fill="#D9F0EC" />
          </g>
        </svg>
      )}

      {kind === 'expression' && (
        <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
          <circle cx="24" cy="24" r="22" fill="#E8F9F1" />
          <g className="cartoon-anim-cap">
            {/* Creative colour palette */}
            <path
              d="M24 11c-7.5 0-13 5.4-13 12.2 0 6.5 5.2 11.8 11.8 11.8 1.9 0 3.2-1.1 3.2-2.7 0-.8-.3-1.4-.7-2-.4-.5-.6-1-.6-1.6 0-1.3 1-2.2 2.4-2.2h2.7c4 0 7.2-3 7.2-6.8C37 14.5 31.2 11 24 11Z"
              fill="#FFFFFF"
              stroke="#00695C"
              strokeWidth="2"
            />
            <circle cx="17.5" cy="20" r="2.3" fill="#E83E9B" />
            <circle cx="22.5" cy="16" r="2.3" fill="#00695C" />
            <circle cx="29" cy="17.5" r="2.3" fill="#3B82F6" />
            <circle cx="31.5" cy="22.5" r="2.1" fill="#F472B6" />
          </g>
        </svg>
      )}
    </span>
  );
};

/**
 * Full-width 2D cartoon Fashion Design Studio Banner matching the reference image:
 * Indian designer sketching a gown at her studio desk with garment rack, dressmaker mannequin,
 * pinned dress sketches, colourful fabric folds, pencils, and design laptop.
 */
export const FashionStudioBannerIllustration: React.FC<ArtworkProps> = ({
  className = 'w-full h-auto',
}) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      className={`block select-none overflow-hidden rounded-[22px] ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg viewBox="0 0 380 154" className="w-full h-auto block" fill="none">
        <defs>
          <linearGradient id={`st-wall-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F2FBF7" />
            <stop offset="55%" stopColor="#FDF4FA" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`st-desk-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E8F9F1" />
          </linearGradient>
          <linearGradient id={`st-kurti-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00796B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
        </defs>

        {/* Studio backdrop wall */}
        <rect width="380" height="154" fill={`url(#st-wall-${uid})`} />

        {/* Soft window light rays */}
        <path d="M136 0h78l-28 118h-72L136 0Z" fill="#FFFFFF" opacity="0.45" />

        {/* Left clothing rack with colourful Indian garments */}
        <g transform="translate(12 16)">
          <rect x="2" y="8" width="90" height="3.5" rx="1.7" fill="#004D40" />
          <rect x="4" y="8" width="3.5" height="92" rx="1.7" fill="#004D40" />
          <rect x="86" y="8" width="3.5" height="92" rx="1.7" fill="#004D40" />

          {/* Garment 1 (violet) */}
          <path d="M18 14c0-3 4-3 4 0" stroke="#00695C" strokeWidth="1.5" />
          <path d="M10 22l10-6 10 6 4 28-6 2-2-14v42H14V38l-2 14-6-2 4-28Z" fill="#00796B" />
          <path d="M20 16v20" stroke="#B7DFD1" strokeWidth="1.5" strokeDasharray="2 2" />

          {/* Garment 2 (soft magenta-pink) */}
          <path d="M44 14c0-3 4-3 4 0" stroke="#9D174D" strokeWidth="1.5" />
          <path d="M36 22l10-6 10 6 3 26-5 2-2-12v42H40V38l-2 12-5-2 3-26Z" fill="#E83E9B" />

          {/* Garment 3 (periwinkle blue) */}
          <path d="M70 14c0-3 4-3 4 0" stroke="#1D4ED8" strokeWidth="1.5" />
          <path d="M62 22l10-6 10 6 3 26-5 2-2-12v42H66V38l-2 12-5-2 3-26Z" fill="#60A5FA" />
        </g>

        {/* Dressmaker mannequin behind desk */}
        <g transform="translate(114 26)">
          <g className="cartoon-anim-book">
            <rect x="17" y="48" width="3" height="40" fill="#94A3B8" />
            <path d="M16 4h5v7h-5V4Z" fill="#80CBC4" />
            <path
              d="M11 13c0-2 3-3 7.5-3s7.5 1 7.5 3l-2 12c2 5 4 11 4 17 0 4-4 6-9.5 6S9 46 9 42c0-6 2-12 4-17l-2-12Z"
              fill="#E8F9F1"
              stroke="#26A69A"
              strokeWidth="1.5"
            />
            <path d="M11 26h15" stroke="#E83E9B" strokeWidth="1.4" />
          </g>
        </g>

        {/* Pinned fashion sketch frames on studio wall */}
        <g transform="translate(248 14)">
          {/* Frame 1 */}
          <rect x="0" y="0" width="44" height="58" rx="4" fill="#FFFFFF" stroke="#B7DFD1" strokeWidth="1.5" />
          <path d="M22 12l-4 12-6 22h20l-6-22-4-12Z" fill="#F2FBF7" stroke="#00796B" strokeWidth="1.4" />
          <circle cx="22" cy="9" r="2.2" fill="#00796B" />
          <circle cx="22" cy="4" r="1.8" fill="#E83E9B" />

          {/* Frame 2 */}
          <rect x="50" y="0" width="44" height="58" rx="4" fill="#FFFFFF" stroke="#B7DFD1" strokeWidth="1.5" />
          <path d="M72 13l-5 10-7 23h24l-7-23-5-10Z" fill="#FFE7F2" stroke="#E83E9B" strokeWidth="1.4" />
          <circle cx="72" cy="9" r="2.2" fill="#E83E9B" />
          <circle cx="72" cy="4" r="1.8" fill="#00695C" />
        </g>

        {/* Potted studio plant on far right */}
        <g transform="translate(338 56)">
          <g className="cartoon-anim-book">
            <path d="M18 44c-10-8-14-20-7-32 9 7 13 18 11 31l-4 1Z" fill="#00796B" opacity="0.22" />
            <path d="M20 42c-8-10-8-22 1-34 8 10 9 22 2 34h-3Z" fill="#00897B" opacity="0.32" />
            <path d="M22 44c8-9 14-18 11-29-8 6-13 15-14 28l3 1Z" fill="#26A69A" opacity="0.45" />
            <path d="M10 44h22l-3 22H13l-3-22Z" fill="#F472B6" />
          </g>
        </g>

        {/* Indian Fashion Designer sketching at center */}
        <g transform="translate(148 16)">
          {/* Hair back flowing */}
          <path
            d="M36 22c-6 10-8 26-3 42l14-2c-3-12-2-26 3-36l-14-4Z"
            fill="#003B31"
          />
          {/* Shoulders & patterned purple kurti */}
          <path
            d="M16 74c4-14 16-20 34-20s30 6 34 20l4 24H12l4-24Z"
            fill={`url(#st-kurti-${uid})`}
          />
          {/* Subtle motif dots on kurti */}
          <circle cx="30" cy="70" r="1.8" fill="#B7DFD1" opacity="0.7" />
          <circle cx="70" cy="72" r="1.8" fill="#B7DFD1" opacity="0.7" />
          <circle cx="48" cy="78" r="1.8" fill="#F9A8D4" opacity="0.75" />

          {/* Yellow tailor measuring tape around neck */}
          <path
            d="M37 54c-3 12-4 24-4 36M63 54c3 12 4 24 4 36"
            stroke="#FACC15"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M35 66h4M34 74h4M62 66h4M63 74h4"
            stroke="#854D0E"
            strokeWidth="1.2"
          />

          {/* Neck & face */}
          <rect x="44" y="45" width="12" height="11" rx="5" fill="#F2B892" />
          <circle cx="50" cy="31" r="18" fill="#F7C5A0" />

          {/* Hair front wave */}
          <path
            d="M32 30c0-12 9-20 20-20 10 0 18 7 18 18-5-5-11-7-19-7-8 0-14 3-17 9h-2Z"
            fill="#003B31"
          />
          {/* Bindi */}
          <circle cx="51" cy="26" r="1.5" fill="#E83E9B" />
          {/* Eyes focused downward on sketch & warm smile */}
          <path d="M41 31c1.5 1.8 4.2 1.8 5.5 0" stroke="#003B31" strokeWidth="2" strokeLinecap="round" />
          <path d="M54 31c1.5 1.8 4.2 1.8 5.5 0" stroke="#003B31" strokeWidth="2" strokeLinecap="round" />
          <circle cx="38" cy="35" r="2.5" fill="#FDA4AF" opacity="0.55" />
          <circle cx="62" cy="35" r="2.5" fill="#FDA4AF" opacity="0.55" />
          <path d="M46 39c2.2 2 5.8 2 8 0" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" />

          {/* Arms & hand holding sketching pencil */}
          <path d="M18 82c6 6 14 11 22 13" stroke="#F7C5A0" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M82 82c-6 6-14 11-22 13" stroke="#F7C5A0" strokeWidth="8.5" strokeLinecap="round" />
        </g>

        {/* Studio Desk Surface */}
        <path d="M0 112h380v42H0v-42Z" fill={`url(#st-desk-${uid})`} />
        <line x1="0" y1="112" x2="380" y2="112" stroke="#E8F9F1" strokeWidth="2" />

        {/* Folded fabric stack on front-left of desk */}
        <g transform="translate(8 100)">
          <rect x="0" y="28" width="84" height="12" rx="5" fill="#E83E9B" />
          <rect x="4" y="16" width="80" height="12" rx="5" fill="#00695C" />
          <rect x="8" y="4" width="74" height="12" rx="5" fill="#F472B6" />
          <line x1="16" y1="10" x2="72" y2="10" stroke="#FCE7F3" strokeWidth="1.5" opacity="0.8" />
        </g>

        {/* Open sketchbook at center desk */}
        <g transform="translate(152 114)">
          <path d="M8 2h82l10 26H-2L8 2Z" fill="#FFFFFF" stroke="#80CBC4" strokeWidth="1.5" />
          {/* Hand-drawn dress outline on sketchbook */}
          <path d="M48 6l-5 7-7 11h24l-7-11-5-7Z" stroke="#00695C" strokeWidth="1.4" fill="#F2FBF7" />
          {/* Pencil held across paper */}
          <line x1="26" y1="-2" x2="46" y2="16" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="26" y1="-2" x2="30" y2="2" stroke="#E83E9B" strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Pencil cup on right-center desk */}
        <g transform="translate(256 86)">
          <line x1="6" y1="4" x2="9" y2="16" stroke="#E83E9B" strokeWidth="3" strokeLinecap="round" />
          <line x1="13" y1="0" x2="13" y2="16" stroke="#00695C" strokeWidth="3" strokeLinecap="round" />
          <line x1="20" y1="3" x2="17" y2="16" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
          <rect x="3" y="14" width="20" height="22" rx="4" fill="#00695C" />
          <rect x="3" y="14" width="20" height="5" rx="2" fill="#00897B" />
        </g>

        {/* Design Laptop on right of desk */}
        <g transform="translate(284 82)">
          <g className="cartoon-anim-cap">
            <path d="M12 0h66l-5 44H7L12 0Z" fill="#004D40" />
            <path d="M16 4h58l-4 36H12L16 4Z" fill="#F2FBF7" />
            {/* Digital dress sketch on laptop screen */}
            <path d="M45 9l-5 9-7 16h24l-7-16-5-9Z" fill="#E8F9F1" stroke="#00695C" strokeWidth="1.5" />
            <circle cx="45" cy="7" r="2" fill="#E83E9B" />
            {/* Keyboard base */}
            <path d="M-8 44h86l-8 8H-14l6-8Z" fill="#004D40" />
          </g>
        </g>

        {/* Subtle sparkles */}
        <g className="cartoon-anim-sparkle">
          <path d="M236 28l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4Z" fill="#E83E9B" />
          <circle cx="106" cy="24" r="2.2" fill="#00695C" />
        </g>
      </svg>
    </span>
  );
};
