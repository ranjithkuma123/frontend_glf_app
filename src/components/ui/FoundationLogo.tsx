import React, { useState } from 'react';
import { FOUNDATION_IDENTITY } from '../../data/foundation.ts';

export interface FoundationLogoProps {
  size?: 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'circle';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<FoundationLogoProps['size']>, string> = {
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
};

const SHAPE_CLASSES: Record<
  NonNullable<FoundationLogoProps['shape']>,
  Record<NonNullable<FoundationLogoProps['size']>, string>
> = {
  rounded: {
    sm: 'rounded-xl',
    md: 'rounded-2xl',
    lg: 'rounded-2xl',
  },
  circle: {
    sm: 'rounded-full',
    md: 'rounded-full',
    lg: 'rounded-full',
  },
};

/**
 * Displays the official Give Laurels Foundation of India logo without distortion,
 * cropping, or recolouring. Uses the verified asset at /assets/aistudio/image_0f145565.png
 * and falls back cleanly only if the image cannot load.
 */
export const FoundationLogo: React.FC<FoundationLogoProps> = ({
  size = 'sm',
  shape = 'circle',
  className = '',
}) => {
  const [assetUnavailable, setAssetUnavailable] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-white border border-[#DDEBE5] flex items-center justify-center shadow-[0_6px_16px_-8px_rgba(0,77,64,0.18)] ${SIZE_CLASSES[size]} ${SHAPE_CLASSES[shape][size]} ${className}`}
      aria-label={FOUNDATION_IDENTITY.organizationName}
    >
      {!assetUnavailable ? (
        <img
          src={FOUNDATION_IDENTITY.officialLogoPath}
          alt={FOUNDATION_IDENTITY.organizationName}
          referrerPolicy="no-referrer"
          onError={() => setAssetUnavailable(true)}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <span
          className="font-display text-[13px] font-extrabold tracking-tight text-[#00695C] select-none"
          aria-hidden="true"
        >
          GL
        </span>
      )}
    </div>
  );
};
