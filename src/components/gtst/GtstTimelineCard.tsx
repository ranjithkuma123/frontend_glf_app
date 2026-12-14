import React from 'react';
import {
  Award,
  CalendarCheck,
  CalendarClock,
  ClipboardCheck,
  type LucideIcon,
} from 'lucide-react';
import { GTST_TIMELINE, type GtstTimelineMilestone } from '../../data/gtst.ts';

function getMilestoneIcon(id: string): LucideIcon {
  if (id === 'reg-opens') return CalendarCheck;
  if (id === 'reg-closes') return CalendarClock;
  if (id === 'main-exam') return Award;
  return ClipboardCheck;
}

export const GtstTimelineCard: React.FC = () => {
  return (
    <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_12px_30px_-16px_rgba(0,105,92,0.16)]">
      <ol className="relative space-y-3.5">
        {GTST_TIMELINE.map((milestone: GtstTimelineMilestone, index) => {
          const Icon = getMilestoneIcon(milestone.id);
          const isLast = index === GTST_TIMELINE.length - 1;

          return (
            <li key={milestone.id} className="relative flex items-start gap-3">
              {/* Connecting vertical track */}
              {!isLast && (
                <span
                  className="pointer-events-none absolute left-[19px] top-10 -bottom-3.5 w-[2px] bg-[#E8F9F1]"
                  aria-hidden="true"
                />
              )}

              {/* Milestone node */}
              <span
                className={`relative z-10 h-10 w-10 rounded-2xl shrink-0 flex items-center justify-center transition-colors ${
                  milestone.highlighted
                    ? 'bg-[#00695C] text-white shadow-[0_8px_18px_-8px_rgba(0,105,92,0.58)]'
                    : 'bg-[#E8F9F1] text-[#00695C]'
                }`}
                aria-hidden="true"
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
              </span>

              {/* Milestone card body */}
              <div
                className={`min-w-0 flex-1 rounded-[18px] px-3.5 py-3 border ${
                  milestone.highlighted
                    ? 'bg-[#F5FBF8] border-[#B7DFD1]'
                    : 'bg-white border-[#DDEBE5]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <p className="font-display text-[14px] font-bold text-[#172B27] leading-snug">
                    {milestone.label}
                  </p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11.5px] font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      milestone.highlighted
                        ? 'bg-[#00695C] text-white'
                        : 'bg-[#E8F9F1] text-[#004D40]'
                    }`}
                  >
                    {milestone.date}
                  </span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#667873] mt-1">
                  {milestone.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
