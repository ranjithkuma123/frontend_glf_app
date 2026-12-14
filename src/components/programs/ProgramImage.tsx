import React, { useEffect, useState } from 'react';
import {
  FlaskConical,
  Flower2,
  GraduationCap,
  Palette,
  Scissors,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { PastelAccent } from '../../theme/tokens.ts';
import type { ProgramIconKey } from '../../types/foundation.ts';

const ICONS: Record<ProgramIconKey, LucideIcon> = {
  gtst: Trophy,
  beautician: Scissors,
  rangavallika: Flower2,
  teachers: GraduationCap,
  science: FlaskConical,
  fashion: Palette,
};

const FALLBACK_SURFACES: Record<PastelAccent, string> = {
  violet: 'from-[#E8F9F1] to-[#B7DFD1] text-[#00695C]',
  pink: 'from-[#FFF0F0] to-[#F5CFE1] text-[#C93B3B]',
  blue: 'from-[#E6F5F3] to-[#D2E4FF] text-[#2D60C8]',
  peach: 'from-[#FFF0F0] to-[#E8F9F1] text-[#00695C]',
  mint: 'from-[#E6F5F3] to-[#E8F9F1] text-[#004D40]',
};

export interface ProgramImageProps {
  primarySrc: string;
  fallbackSrc: string;
  alt: string;
  iconKey: ProgramIconKey;
  accent: PastelAccent;
  className?: string;
}

/**
 * Resilient program photography renderer:
 * 1. Attempts the official program asset path (e.g. /assets/PROGRAM_GTST.png).
 * 2. Falls back automatically to the bundled high-resolution educational photograph.
 * 3. Renders a clean pastel vector emblem if all image sources fail (zero broken images).
 */
export const ProgramImage: React.FC<ProgramImageProps> = ({
  primarySrc,
  fallbackSrc,
  alt,
  iconKey,
  accent,
  className = '',
}) => {
  const [sourceStage, setSourceStage] = useState<'primary' | 'fallback' | 'emblem'>(
    primarySrc === fallbackSrc ? 'fallback' : 'primary',
  );

  useEffect(() => {
    setSourceStage(primarySrc === fallbackSrc ? 'fallback' : 'primary');
  }, [primarySrc, fallbackSrc]);

  if (sourceStage === 'emblem') {
    const Icon = ICONS[iconKey];
    return (
      <div
        className={`w-full h-full bg-gradient-to-br flex items-center justify-center ${FALLBACK_SURFACES[accent]} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="h-14 w-14 rounded-2xl bg-white/85 flex items-center justify-center shadow-sm">
          <Icon className="h-7 w-7" strokeWidth={1.9} aria-hidden="true" />
        </div>
      </div>
    );
  }

  const activeSrc = sourceStage === 'primary' ? primarySrc : fallbackSrc;

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (sourceStage === 'primary' && fallbackSrc && fallbackSrc !== primarySrc) {
          setSourceStage('fallback');
        } else {
          setSourceStage('emblem');
        }
      }}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
