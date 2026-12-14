import React, { useId } from 'react';
import { useViewportAnimation } from '../../home/icons/useViewportAnimation.ts';

export type GtstStudySubjectKind =
  | 'syllabus'
  | 'reasoning'
  | 'mathematics'
  | 'science'
  | 'general';

/**
 * Resolves a study material's subject illustration kind from real backend metadata.
 */
export function resolveStudySubjectKind(
  subject?: string,
  category?: string,
  title?: string,
): GtstStudySubjectKind {
  const text = `${subject ?? ''} ${category ?? ''} ${title ?? ''}`.toLowerCase();
  if (text.includes('syllabus') || text.includes('curriculum')) return 'syllabus';
  if (text.includes('reason') || text.includes('logic') || text.includes('aptitude') || text.includes('pattern')) {
    return 'reasoning';
  }
  if (text.includes('math') || text.includes('algebra') || text.includes('geometry') || text.includes('arithmetic')) {
    return 'mathematics';
  }
  if (text.includes('science') || text.includes('physics') || text.includes('chem') || text.includes('bio')) {
    return 'science';
  }
  return 'general';
}

/**
 * Hero left 2D illustration: Graduation cap resting on stacked colourful study books.
 */
export const GtstStudyHeroBooksCapIllustration: React.FC<{ className?: string }> = ({
  className = 'w-[74px] h-[64px]',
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
      <svg viewBox="0 0 92 78" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`shb-cap-${uid}`} x1="16" y1="8" x2="76" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`shb-b1-${uid}`} x1="10" y1="54" x2="82" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#00695C" />
          </linearGradient>
          <linearGradient id={`shb-b2-${uid}`} x1="12" y1="40" x2="80" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id={`shb-sh-${uid}`} x="-20%" y="-20%" width="145%" height="145%">
            <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#172B27" floodOpacity="0.34" />
          </filter>
        </defs>

        <g className="cartoon-anim-book" filter={`url(#shb-sh-${uid})`}>
          {/* Bottom Blue/Indigo Book */}
          <rect x="10" y="55" width="72" height="14" rx="4.5" fill={`url(#shb-b1-${uid})`} />
          <rect x="16" y="58.5" width="60" height="7" rx="2" fill="#EDF8F6" fillOpacity="0.94" />
          <rect x="10" y="55" width="9.5" height="14" rx="3.5" fill="#23756A" />

          {/* Top Golden Book */}
          <rect x="14" y="42" width="66" height="14" rx="4.5" fill={`url(#shb-b2-${uid})`} />
          <rect x="20" y="45.5" width="54" height="7" rx="2" fill="#FFFBEB" fillOpacity="0.94" />
          <rect x="14" y="42" width="9" height="14" rx="3.5" fill="#D97706" />
        </g>

        {/* Graduation Cap */}
        <g className="cartoon-anim-cap" filter={`url(#shb-sh-${uid})`}>
          <path d="M28 31V41C28 45 36 48 46 48C56 48 64 45 64 41V31" fill="#004D40" />
          <polygon
            points="46,11 82,25 46,38 10,25"
            fill={`url(#shb-cap-${uid})`}
            stroke="#B7DFD1"
            strokeWidth="1.2"
          />
          <circle cx="46" cy="24" r="2.6" fill="#FDE047" />
          <path d="M46 24C61 26 72 29 74 41" stroke="#FDE047" strokeWidth="2.3" strokeLinecap="round" />
          <rect x="71.5" y="40" width="5" height="8.5" rx="2.5" fill="#FBBF24" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Hero right 2D cartoon illustration: cheerful student studying an open GTST+ book
 * with glowing idea rays & floating sparkles.
 */
export const GtstStudyHeroStudentIllustration: React.FC<{ className?: string }> = ({
  className = 'w-[126px] h-[94px]',
}) => {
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
      <svg
        viewBox="0 0 154 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`shs-skin-${uid}`} x1="78" y1="18" x2="120" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="100%" stopColor="#F6BA97" />
          </linearGradient>
          <linearGradient id={`shs-book-${uid}`} x1="20" y1="68" x2="96" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00897B" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`shs-bulb-${uid}`} x1="16" y1="22" x2="36" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Glowing Idea Lightbulb & Sparkle Rays */}
        <g className="cartoon-anim-sparkle" strokeLinecap="round">
          <circle cx="28" cy="36" r="14" fill="#FDE047" fillOpacity="0.22" />
          <path d="M28 24C23.6 24 20 27.6 20 32C20 35 21.8 37.5 24 39V42H32V39C34.2 37.5 36 35 36 32C36 27.6 32.4 24 28 24Z" fill={`url(#shs-bulb-${uid})`} />
          <rect x="24.5" y="42.5" width="7" height="3.2" rx="1.6" fill="#B7DFD1" />
          <path d="M12 24L5 19" stroke="#FDE047" strokeWidth="2.4" />
          <path d="M10 35L2 35" stroke="#FBBF24" strokeWidth="2.2" />
          <path d="M28 16V9" stroke="#FDE047" strokeWidth="2.3" />
          <path d="M42 22L48 16" stroke="#FBBF24" strokeWidth="2.2" />
          <circle cx="144" cy="24" r="2.3" fill="#CBE8DC" />
        </g>

        {/* Cheerful Student Studying */}
        <g className="cartoon-anim-cap">
          {/* Flowing dark hair back */}
          <path
            d="M72 42C68 22 82 8 104 9C124 10 138 24 138 46C142 58 144 74 136 86H74C66 76 68 58 72 42Z"
            fill="#004D40"
          />
          {/* Backpack behind */}
          <rect x="80" y="68" width="58" height="42" rx="16" fill="#00796B" />
          {/* Shirt */}
          <path
            d="M78 112V86C78 74 88 68 104 68C120 68 134 75 134 88V112H78Z"
            fill="#F2FBF7"
          />
          {/* Backpack Straps */}
          <path d="M87 71C85 83 84 96 86 112H94C93 96 94 83 95 71H87Z" fill="#00796B" />
          <path d="M118 71C120 83 121 96 119 112H127C128 96 127 83 125 71H118Z" fill="#00796B" />

          {/* Neck */}
          <rect x="97" y="57" width="13" height="14" rx="6" fill="#F2B48E" />

          {/* Ears */}
          <circle cx="82" cy="41" r="5" fill="#F6BA97" />
          <circle cx="123" cy="41" r="5" fill="#F6BA97" />

          {/* Face */}
          <rect x="83" y="19" width="40" height="42" rx="19" fill={`url(#shs-skin-${uid})`} />
          {/* Front Hair Sweeps */}
          <path
            d="M81 35C82 20 93 12 106 13C117 14 125 21 126 34C118 28 111 23 102 22C94 25 88 29 81 35Z"
            fill="#004D40"
          />
          {/* Cute purple hair clip */}
          <rect x="115" y="25" width="9" height="4" rx="2" transform="rotate(24 115 25)" fill="#FBBF24" />

          {/* Eyes & Smile */}
          <path d="M90 33C92.5 31.2 95.2 31.2 97.5 32.8" stroke="#004D40" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M107 32.8C109.5 31.2 112.2 31.2 114.5 33" stroke="#004D40" strokeWidth="1.9" strokeLinecap="round" />
          <ellipse cx="94" cy="39" rx="2.5" ry="3.1" fill="#172B27" />
          <ellipse cx="110.5" cy="39" rx="2.5" ry="3.1" fill="#172B27" />
          <circle cx="94.9" cy="37.9" r="0.9" fill="#FFFFFF" />
          <circle cx="111.4" cy="37.9" r="0.9" fill="#FFFFFF" />
          <ellipse cx="89" cy="45" rx="3.2" ry="1.9" fill="#FB7185" fillOpacity="0.35" />
          <ellipse cx="116" cy="45" rx="3.2" ry="1.9" fill="#FB7185" fillOpacity="0.35" />
          <path d="M96.5 47C99.5 51.5 106 51.5 109 47" stroke="#D95D6F" strokeWidth="2.1" strokeLinecap="round" />

          {/* Arms holding open book */}
          <path d="M126 92C120 100 106 102 95 96" stroke="#F6BA97" strokeWidth="8.5" strokeLinecap="round" />
        </g>

        {/* Open GTST+ Study Book held forward */}
        <g className="cartoon-anim-book" transform="rotate(-6 62 92)">
          <path
            d="M24 74C38 69 51 71 62 79C73 71 86 69 100 74L95 110C82 106 71 107 62 112C53 107 42 106 29 110L24 74Z"
            fill={`url(#shs-book-${uid})`}
            stroke="#E8F9F1"
            strokeWidth="1.4"
          />
          {/* White page edges */}
          <path
            d="M27 72C39 67 51 69 62 76C73 69 85 67 97 72L95 77C84 73 72 75 62 81C52 75 40 73 29 77L27 72Z"
            fill="#FFFFFF"
          />
          <text
            x="78"
            y="95"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            GTST+
          </text>
          {/* Left holding hand */}
          <circle cx="29" cy="94" r="5.2" fill="#FFE1C8" stroke="#EAB391" strokeWidth="1" />
          <circle cx="96" cy="96" r="5.2" fill="#FFE1C8" stroke="#EAB391" strokeWidth="1" />
        </g>
      </svg>
    </span>
  );
};

/**
 * Small 2D PDF file badge icon for each individual study material card.
 */
export const GtstPdfFileIcon: React.FC<{ className?: string }> = ({
  className = 'h-11 w-10',
}) => {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <svg viewBox="0 0 42 46" fill="none" className="w-full h-full overflow-visible">
        <path
          d="M7 5.5C7 3.6 8.6 2 10.5 2H26.5L36 11.5V40.5C36 42.4 34.4 44 32.5 44H10.5C8.6 44 7 42.4 7 40.5V5.5Z"
          fill="#FFFDF6"
          stroke="#E8F9F1"
          strokeWidth="1.6"
        />
        <path d="M26 2.5V10C26 11.1 26.9 12 28 12H35.5" fill="#E8F9F1" />
        <rect x="2" y="19.5" width="32" height="14" rx="4" fill="#EF4444" />
        <text
          x="18"
          y="29.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="9.5"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="0.4"
        >
          PDF
        </text>
      </svg>
    </span>
  );
};

/**
 * Miniature stacked books icon for the "X Materials for Class N" count pill.
 */
export const GtstMiniBooksBadgeIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
    <rect x="3" y="15.5" width="18" height="4.5" rx="1.6" fill="#00695C" />
    <rect x="5" y="16.8" width="14" height="1.9" rx="0.8" fill="#E8F9F1" />
    <rect x="4" y="10.2" width="16" height="4.5" rx="1.6" fill="#3B82F6" />
    <rect x="6" y="11.5" width="12" height="1.9" rx="0.8" fill="#E6F5F3" />
    <rect x="3.5" y="5" width="17" height="4.5" rx="1.6" fill="#FF6B6B" />
    <rect x="5.5" y="6.3" width="13" height="1.9" rx="0.8" fill="#FFF0F0" />
  </svg>
);

/**
 * 2D cartoon Syllabus checklist clipboard + books & leaves for the Official Syllabus card.
 */
export const GtstSyllabusClipboardIllustration: React.FC<{
  label?: string;
  className?: string;
}> = ({ label, className = 'w-[84px] h-[74px]' }) => {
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
      <svg viewBox="0 0 104 84" fill="none" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`sc-board-${uid}`} x1="26" y1="10" x2="78" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26A69A" />
            <stop offset="100%" stopColor="#004D40" />
          </linearGradient>
          <linearGradient id={`sc-leaf-${uid}`} x1="6" y1="36" x2="26" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>

        {/* Left & Right leaves */}
        <g className="cartoon-anim-leaf-left">
          <path d="M24 72C12 64 7 50 10 38C20 42 26 55 24 72Z" fill={`url(#sc-leaf-${uid})`} />
          <path d="M22 72C12 71 5 64 4 56C12 56 19 62 22 72Z" fill="#10B981" fillOpacity="0.82" />
        </g>
        <g className="cartoon-anim-leaf-right">
          <path d="M80 72C91 65 98 52 96 40C86 44 80 56 80 72Z" fill={`url(#sc-leaf-${uid})`} />
        </g>

        {/* Clipboard */}
        <g transform="rotate(6 52 44)" className="cartoon-anim-book">
          <rect x="26" y="11" width="52" height="62" rx="10" fill={`url(#sc-board-${uid})`} />
          <rect x="31" y="16.5" width="42" height="51" rx="6" fill="#FFFFFF" />
          <rect x="41" y="6" width="22" height="9" rx="4.5" fill="#00796B" stroke="#CBE8DC" strokeWidth="1.5" />
          <circle cx="52" cy="10.5" r="2" fill="#FFFFFF" />

          {label && (
            <text
              x="52"
              y="28.5"
              textAnchor="middle"
              fill="#004D40"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              {label}
            </text>
          )}

          {/* Check rows */}
          {[0, 1, 2].map((row) => {
            const y = label ? 35 + row * 10.5 : 27 + row * 12.5;
            return (
              <g key={row}>
                <rect x="36" y={y} width="8.5" height="8.5" rx="2.5" fill="#00796B" />
                <path
                  d={`M${38} ${y + 4.3}L${39.6} ${y + 6}L${42.8} ${y + 2.6}`}
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="48" y={y + 2.5} width={row === 1 ? 19 : 16} height="3.2" rx="1.6" fill="#80CBC4" />
              </g>
            );
          })}
        </g>
      </svg>
    </span>
  );
};

/**
 * Subject-specific 2D animated cartoon illustrations for Study Material cards:
 * Syllabus (clipboard), Reasoning (brain + glowing bulb), Mathematics (calculator + ruler + pi),
 * Science (lab flasks + atom), General (open study book).
 */
export const GtstSubjectCartoonIllustration: React.FC<{
  kind: GtstStudySubjectKind;
  className?: string;
}> = ({ kind, className = 'w-[78px] h-[60px]' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  if (kind === 'syllabus') {
    return <GtstSyllabusClipboardIllustration label="Syllabus" className={className} />;
  }

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center shrink-0 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      {kind === 'reasoning' && (
        <svg viewBox="0 0 104 76" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`sr-head-${uid}`} x1="20" y1="16" x2="68" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#004D40" />
            </linearGradient>
            <linearGradient id={`sr-bulb-${uid}`} x1="66" y1="12" x2="90" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>

          {/* Stylized thinking head profile + brain */}
          <g className="cartoon-anim-book">
            <path
              d="M27 42C24 27 34 15 49 15C62 15 71 24 71 36C71 40 74 44 74 47C74 50 71 51 70 53C70 59 66 63 59 63H56V70H34V61C29 56 28 49 27 42Z"
              fill={`url(#sr-head-${uid})`}
            />
            {/* Brain icon inside */}
            <path
              d="M36 33C36 28 40 24.5 45 25C47 22.5 52 22.5 55 25C60 25 63.5 29 63 34C65 37 63 42 58.5 42.5C56 45 50 45 48 42.5C43 44.5 36.5 41.5 36 36.5C34.5 35.5 34.5 34 36 33Z"
              fill="#FFFFFF"
              stroke="#B7DFD1"
              strokeWidth="1.2"
            />
            <path d="M49 25.5V41.5M42 32C44 33.5 46 33.5 48 32M51 35C53 33.5 56 33.5 58 35" stroke="#00695C" strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* Glowing Idea Lightbulb */}
          <g className="cartoon-anim-sparkle">
            <circle cx="80" cy="28" r="14" fill="#FDE047" fillOpacity="0.28" />
            <path
              d="M80 16C74.5 16 70 20.5 70 26C70 29.6 72 32.8 75 34.5V38.5H85V34.5C88 32.8 90 29.6 90 26C90 20.5 85.5 16 80 16Z"
              fill={`url(#sr-bulb-${uid})`}
            />
            <rect x="75.5" y="39" width="9" height="4" rx="2" fill="#00897B" />
            <path d="M80 8V12M94 26H98M90 14L93 11M67 14L64 11" stroke="#F59E0B" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        </svg>
      )}

      {kind === 'mathematics' && (
        <svg viewBox="0 0 104 76" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`sm-calc-${uid}`} x1="26" y1="12" x2="74" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#00695C" />
            </linearGradient>
            <linearGradient id={`sm-rul-${uid}`} x1="12" y1="30" x2="48" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>

          {/* Calculator */}
          <g transform="rotate(-5 52 38)" className="cartoon-anim-book">
            <rect x="29" y="13" width="44" height="54" rx="9" fill={`url(#sm-calc-${uid})`} />
            <rect x="34.5" y="19" width="33" height="12" rx="3.5" fill="#E6F5F3" />
            <rect x="52" y="23.5" width="11" height="3" rx="1.5" fill="#00695C" />
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={35 + c * 8.4}
                  y={35.5 + r * 9}
                  width="6.4"
                  height="6.4"
                  rx="2"
                  fill={c === 3 ? '#FF8585' : '#E8F9F1'}
                />
              )),
            )}
          </g>

          {/* Triangle Ruler */}
          <g className="cartoon-anim-cap">
            <path
              d="M14 66V30L48 66H14Z"
              fill={`url(#sm-rul-${uid})`}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <polygon points="21,59 21,45 34,59" fill="#FFFFFF" />
          </g>

          {/* Pi Symbol */}
          <text
            x="87"
            y="40"
            textAnchor="middle"
            fill="#004D40"
            fontSize="26"
            fontWeight="800"
            fontFamily="Georgia, serif"
            className="cartoon-anim-sparkle"
          >
            π
          </text>
        </svg>
      )}

      {kind === 'science' && (
        <svg viewBox="0 0 108 76" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`ss-f1-${uid}`} x1="24" y1="36" x2="54" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00897B" />
              <stop offset="100%" stopColor="#00695C" />
            </linearGradient>
            <linearGradient id={`ss-f2-${uid}`} x1="56" y1="36" x2="86" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>

          {/* Left decorative leaf */}
          <g className="cartoon-anim-leaf-left">
            <path d="M22 68C11 60 6 47 9 36C18 40 24 53 22 68Z" fill="#10B981" />
            <path d="M20 68C11 67 5 60 4 53C12 53 18 59 20 68Z" fill="#34D399" />
          </g>

          {/* Orbiting Atom */}
          <g className="cartoon-anim-sparkle">
            <ellipse cx="86" cy="24" rx="14" ry="5.5" transform="rotate(-32 86 24)" stroke="#00897B" strokeWidth="1.8" />
            <ellipse cx="86" cy="24" rx="14" ry="5.5" transform="rotate(32 86 24)" stroke="#FF6B6B" strokeWidth="1.8" />
            <circle cx="86" cy="24" r="3.4" fill="#FF8585" />
          </g>

          {/* Conical Violet Flask */}
          <g className="cartoon-anim-book">
            <path
              d="M34 18H46V31L57 56C59 61 55.5 67 50 67H30C24.5 67 21 61 23 56L34 31V18Z"
              fill="#F2FBF7"
              stroke="#80CBC4"
              strokeWidth="1.8"
            />
            <path
              d="M27.5 47H52.5L56.5 56.5C58 60.5 55 65.5 50 65.5H30C25 65.5 22 60.5 23.5 56.5L27.5 47Z"
              fill={`url(#ss-f1-${uid})`}
            />
            <rect x="31.5" y="15" width="17" height="4" rx="2" fill="#00897B" />
            <circle cx="38" cy="55" r="2.2" fill="#E8F9F1" fillOpacity="0.85" />
            <circle cx="45" cy="59" r="1.8" fill="#E8F9F1" fillOpacity="0.75" />
          </g>

          {/* Conical Blue Flask */}
          <g className="cartoon-anim-cap">
            <path
              d="M66 28H76V38L85 57C87 61.5 84 67 79 67H63C58 67 55 61.5 57 57L66 38V28Z"
              fill="#EDF8F6"
              stroke="#93C5FD"
              strokeWidth="1.8"
            />
            <path
              d="M60.5 51H81.5L84.5 57.5C86 61 83.2 65.5 79 65.5H63C58.8 65.5 56 61 57.5 57.5L60.5 51Z"
              fill={`url(#ss-f2-${uid})`}
            />
            <rect x="64" y="25.5" width="14" height="3.8" rx="1.9" fill="#3B82F6" />
          </g>
        </svg>
      )}

      {kind === 'general' && (
        <svg viewBox="0 0 96 70" fill="none" className="w-full h-full overflow-visible">
          <g className="cartoon-anim-book">
            <path
              d="M14 22C26 17 38 19 48 26C58 19 70 17 82 22V56C70 51 58 53 48 60C38 53 26 51 14 56V22Z"
              fill="#E8F9F1"
              stroke="#00695C"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="48" y1="26" x2="48" y2="60" stroke="#00695C" strokeWidth="1.8" />
            <path d="M22 32H40M22 40H38M56 32H74M56 40H72" stroke="#00897B" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </svg>
      )}
    </span>
  );
};

/**
 * Lower educational background illustration on soft lavender waves:
 * open book, stacked books, classroom globe, and leaves. Strictly pointer-events-none.
 */
export const GtstStudyMaterialsFooterIllustration: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const { containerRef, isPlaying } = useViewportAnimation();

  return (
    <span
      ref={containerRef}
      data-anim-playing={isPlaying ? 'true' : 'false'}
      aria-hidden="true"
      className={`pointer-events-none select-none block w-full -mb-4 pt-2 ${
        isPlaying ? '' : 'cartoon-paused'
      } ${className}`}
    >
      <svg
        viewBox="0 0 420 132"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block overflow-visible"
      >
        <defs>
          <linearGradient id={`smf-w1-${uid}`} x1="0" y1="34" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2FBF7" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#B7DFD1" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={`smf-w2-${uid}`} x1="0" y1="78" x2="420" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B7DFD1" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#E8F9F1" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id={`smf-globe-${uid}`} x1="238" y1="16" x2="294" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>

        {/* Soft layered lavender waves */}
        <path
          d="M0 44C82 14 146 86 242 52C318 25 372 18 420 32V132H0V44Z"
          fill={`url(#smf-w1-${uid})`}
        />
        <path
          d="M0 90C76 64 152 108 248 92C326 78 378 74 420 86V132H0V90Z"
          fill={`url(#smf-w2-${uid})`}
        />

        {/* Botanical leaves */}
        <g className="cartoon-anim-leaf-left">
          <path d="M124 106C110 98 102 82 106 70C118 74 126 88 124 106Z" fill="#10B981" />
          <path d="M122 106C109 105 99 98 97 88C107 88 117 95 122 106Z" fill="#34D399" />
        </g>
        <g className="cartoon-anim-leaf-right">
          <path d="M294 106C310 98 320 84 318 72C306 76 296 89 294 106Z" fill="#10B981" />
          <path d="M296 106C310 106 322 100 325 90C313 90 302 96 296 106Z" fill="#34D399" />
        </g>

        {/* Classroom Globe */}
        <g className="cartoon-anim-cap">
          {/* Stand */}
          <path d="M242 84C254 96 278 96 290 80C298 68 298 46 286 32" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="256" y="92" width="14" height="10" rx="3" fill="#D97706" />
          <ellipse cx="263" cy="103" rx="20" ry="5.5" fill="#F59E0B" />
          {/* Sphere */}
          <circle cx="265" cy="53" r="29" fill={`url(#smf-globe-${uid})`} stroke="#BAE6FD" strokeWidth="1.5" />
          {/* Continents */}
          <path d="M246 38C252 33 263 32 269 39C272 43 267 49 261 50C254 51 247 47 246 38Z" fill="#34D399" />
          <path d="M266 56C272 52 283 54 286 62C284 71 275 76 268 74C263 72 262 61 266 56Z" fill="#4ADE80" />
          <path d="M242 58C247 56 254 59 255 66C255 72 249 75 244 72C240 69 239 61 242 58Z" fill="#34D399" />
        </g>

        {/* Stacked Books on Left */}
        <g className="cartoon-anim-book">
          <rect x="116" y="84" width="106" height="19" rx="5.5" fill="#F59E0B" />
          <rect x="124" y="88.5" width="90" height="10" rx="2.5" fill="#FFFBEB" fillOpacity="0.94" />
          <rect x="116" y="84" width="12" height="19" rx="4.5" fill="#D97706" />

          <rect x="122" y="66" width="98" height="19" rx="5.5" fill="#00796B" />
          <rect x="130" y="70.5" width="82" height="10" rx="2.5" fill="#F2FBF7" fillOpacity="0.94" />
          <rect x="122" y="66" width="12" height="19" rx="4.5" fill="#004D40" />
        </g>

        {/* Open White Study Book Foreground */}
        <g className="cartoon-anim-book">
          <path
            d="M168 74C184 68 202 70 216 79C230 70 248 68 264 74L256 112C242 106 227 108 216 115C205 108 190 106 176 112L168 74Z"
            fill="#00695C"
          />
          <path
            d="M172 70C186 64 202 66 216 75C230 66 246 64 260 70L253 106C240 101 226 102 216 109C206 102 192 101 179 106L172 70Z"
            fill="#FFFFFF"
            stroke="#B7DFD1"
            strokeWidth="1.4"
          />
          <line x1="216" y1="75" x2="216" y2="109" stroke="#80CBC4" strokeWidth="1.5" />
          <path d="M182 81H206M184 88H206M186 95H204" stroke="#B7DFD1" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M226 81H250M226 88H248M226 95H245" stroke="#B7DFD1" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
};
