import React, { useState } from 'react';
import type { ImpactMilestoneRecord } from '../../data/impact.ts';
import { SectionHeader } from '../ui/index.ts';

export interface ImpactMilestonesTimelineProps {
  milestones: readonly ImpactMilestoneRecord[];
}

const MilestoneCard: React.FC<{ milestone: ImpactMilestoneRecord }> = ({
  milestone,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(milestone.imageUrl) && !imageFailed;

  return (
    <article className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)]">
      <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-[#E8F9F1] text-[#00695C] font-display text-[11px] font-bold leading-none tabular-nums">
        {milestone.dateLabel}
      </span>
      <h3 className="font-display text-[15px] font-bold text-[#172B27] mt-2.5 leading-snug">
        {milestone.title}
      </h3>
      <p className="text-[13px] leading-relaxed text-[#667873] mt-1">
        {milestone.description}
      </p>
      {showImage && (
        <div className="mt-3 aspect-[16/9] w-full rounded-[14px] overflow-hidden bg-[#F5FBF8] border border-[#DDEBE5]">
          <img
            src={milestone.imageUrl}
            alt={milestone.imageAlt ?? milestone.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </article>
  );
};

/**
 * Vertical milestone timeline with violet markers.
 * Returns null cleanly when no verified milestones exist.
 */
export const ImpactMilestonesTimeline: React.FC<
  ImpactMilestonesTimelineProps
> = ({ milestones }) => {
  if (milestones.length === 0) return null;

  return (
    <section aria-label="Our milestones" className="space-y-3">
      <SectionHeader
        title="Our Milestones"
        count={milestones.length}
        subtitle="Verified journey and foundation achievements"
      />

      <ol className="relative pl-6 space-y-3.5 before:content-[''] before:absolute before:left-[9px] before:top-3 before:bottom-3 before:w-[2px] before:bg-[#B7DFD1]">
        {milestones.map((milestone) => (
          <li key={milestone.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-6 top-4 h-5 w-5 rounded-full bg-[#E8F9F1] border-2 border-[#00695C] flex items-center justify-center"
            >
              <span className="h-2 w-2 rounded-full bg-[#00695C]" />
            </span>
            <MilestoneCard milestone={milestone} />
          </li>
        ))}
      </ol>
    </section>
  );
};
