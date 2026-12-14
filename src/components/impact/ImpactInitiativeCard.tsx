import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { FoundationProgram } from '../../types/foundation.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';
import { StatusBadge } from '../ui/index.ts';

export interface ImpactInitiativeCardProps {
  program: FoundationProgram;
  onViewDetails: (program: FoundationProgram) => void;
}

/**
 * Mobile initiative card for the Impact screen reusing existing FoundationProgram
 * data and ProgramImage fallback pipeline without duplicating program records.
 */
export const ImpactInitiativeCard: React.FC<ImpactInitiativeCardProps> = ({
  program,
  onViewDetails,
}) => {
  return (
    <article className="overflow-hidden rounded-[22px] bg-white border border-[#DDEBE5] shadow-[0_10px_26px_-16px_rgba(0,105,92,0.16)] transition-all duration-150 hover:border-[#B7DFD1]">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5FBF8] border-b border-[#FFFDF6]">
        <ProgramImage
          primarySrc={program.imagePath}
          fallbackSrc={program.fallbackImagePath}
          alt={program.imageAlt}
          iconKey={program.iconKey}
          accent={program.accent}
        />
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-white/92 text-[#172B27] font-display text-[11px] font-bold leading-none shadow-xs backdrop-blur-xs">
            {program.category}
          </span>
          <StatusBadge
            label={program.statusLabel}
            variant={program.status}
            className="shadow-xs backdrop-blur-xs"
          />
        </div>
      </div>

      <div className="p-4">
        <div className="min-w-0">
          <h3 className="font-display text-[15.5px] font-bold text-[#172B27] leading-snug">
            {program.name}
          </h3>
          {program.subtitle && (
            <p className="text-[12px] font-semibold text-[#00695C] mt-0.5">
              {program.subtitle}
            </p>
          )}
          <p className="text-[13px] leading-relaxed text-[#667873] mt-1.5 line-clamp-2">
            {program.summary}
          </p>
        </div>

        <div className="mt-3.5 pt-3 border-t border-[#FFFDF6] flex items-center justify-between gap-3">
          <span className="text-[12px] font-medium text-[#667873] truncate">
            {program.focusArea}
          </span>

          <button
            type="button"
            onClick={() => onViewDetails(program)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-2xl bg-[#E8F9F1] text-[#00695C] font-display text-[12.5px] font-bold whitespace-nowrap transition-colors hover:bg-[#B7DFD1] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <span>View Details</span>
            <ArrowRight
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={2.3}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
};
