import React from 'react';
import { PROGRAM_FILTER_CATEGORIES } from '../../data/foundation.ts';
import type { ProgramFilterCategory } from '../../types/foundation.ts';

export interface ProgramCategoryFilterProps {
  activeCategory: ProgramFilterCategory;
  onSelectCategory: (category: ProgramFilterCategory) => void;
}

/**
 * Compact horizontal scrollable category filter bar for the Programs screen.
 * Keeps vertical footprint minimal while preserving comfortable 44px touch targets.
 */
export const ProgramCategoryFilter: React.FC<ProgramCategoryFilterProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Filter programs by category"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-[18px] px-[18px] py-0.5"
    >
      {PROGRAM_FILTER_CATEGORIES.map((category) => {
        const isSelected = activeCategory === category;

        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectCategory(category)}
            className={`min-h-[40px] px-3.5 rounded-2xl font-display text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#00695C] ${
              isSelected
                ? 'bg-[#00695C] text-white shadow-[0_8px_18px_-8px_rgba(0,105,92,0.58)]'
                : 'bg-white text-[#667873] border border-[#DDEBE5] hover:border-[#B7DFD1] hover:text-[#172B27]'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
};
