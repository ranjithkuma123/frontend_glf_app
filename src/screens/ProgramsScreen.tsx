import React, { useMemo, useState } from 'react';
import { FOUNDATION_PROGRAMS } from '../data/foundation.ts';
import type { InAppBrowserRequest } from '../services/inAppBrowserPolicy.ts';
import { useSectionData } from '../services/sectionState.ts';
import type {
  FoundationProgram,
  ProgramFilterCategory,
} from '../types/foundation.ts';
import { ProgramCategoryFilter } from '../components/programs/ProgramCategoryFilter.tsx';
import { ProgramsBanner } from '../components/programs/ProgramsBanner.tsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  ProgramCard,
  SectionHeader,
} from '../components/ui/index.ts';

export interface ProgramsScreenProps {
  onOpenProgramDetail: (program: FoundationProgram) => void;
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

/**
 * Complete Stage-3 Programs Screen.
 * Combines the soft-violet introduction banner, compact horizontal category filter,
 * six verified program cards, and built-in loading / empty / error states.
 */
export const ProgramsScreen: React.FC<ProgramsScreenProps> = ({
  onOpenProgramDetail,
  onOpenInAppBrowser,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProgramFilterCategory>('All');
  const { status, data: programs, errorMessage, refresh } =
    useSectionData<FoundationProgram>(FOUNDATION_PROGRAMS);

  const filteredPrograms = useMemo(() => {
    if (activeCategory === 'All') {
      return programs;
    }
    return programs.filter((program) =>
      program.filterCategories.includes(activeCategory),
    );
  }, [activeCategory, programs]);

  return (
    <div className="space-y-5 animate-screen-enter">
      {/* Compact Soft-Violet Introduction Banner */}
      <ProgramsBanner totalPrograms={programs.length} />

      {/* Horizontal Category Filter Strip */}
      <ProgramCategoryFilter
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* Programs Feed with Loading / Error / Empty State Support */}
      <section aria-label="Give Laurels Foundation programs list" className="space-y-3.5">
        <SectionHeader
          title={
            activeCategory === 'All'
              ? 'All Initiatives'
              : `${activeCategory} Programs`
          }
          count={status === 'success' ? filteredPrograms.length : undefined}
          actionLabel={activeCategory !== 'All' ? 'Reset' : undefined}
          onAction={
            activeCategory !== 'All' ? () => setActiveCategory('All') : undefined
          }
        />

        {status === 'loading' && (
          <LoadingState
            variant="cards"
            count={3}
            label="Loading Give Laurels Foundation programs"
          />
        )}

        {status === 'error' && (
          <ErrorState
            title="Unable to load programs"
            message={
              errorMessage ??
              'We could not retrieve foundation programs right now. Please try again.'
            }
            onRetry={() => {
              void refresh(async () => [...FOUNDATION_PROGRAMS]);
            }}
          />
        )}

        {status === 'success' && filteredPrograms.length === 0 && (
          <EmptyState
            title="No programs in this category"
            description="Try selecting another category or view all initiatives offered by Give Laurels Foundation of India."
            actionLabel="Show All Programs"
            onAction={() => setActiveCategory('All')}
          />
        )}

        {status === 'success' && filteredPrograms.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPrograms.map((program) => (
              <ProgramCard
                key={program.id}
                program={program}
                onSelect={onOpenProgramDetail}
                onViewMore={onOpenProgramDetail}
                onRegister={onOpenProgramDetail}
                onOpenInAppBrowser={onOpenInAppBrowser}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
