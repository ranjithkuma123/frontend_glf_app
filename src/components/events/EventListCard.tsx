import React from 'react';
import { Calendar, ChevronRight, MapPin } from 'lucide-react';
import type { FoundationEventRecord } from '../../data/events.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';
import { StatusBadge } from '../ui/index.ts';

export interface EventListCardProps {
  event: FoundationEventRecord;
  onViewDetails: (eventId: string) => void;
}

/**
 * Reusable compact event card ready for upcoming or past foundation events
 * returned from verified application data or backend endpoints.
 */
export const EventListCard: React.FC<EventListCardProps> = ({
  event,
  onViewDetails,
}) => {
  return (
    <button
      type="button"
      onClick={() => onViewDetails(event.id)}
      className="w-full text-left rounded-[22px] bg-white border border-[#DDEBE5] p-3.5 shadow-[0_10px_24px_-14px_rgba(0,105,92,0.14)] transition-all duration-150 hover:border-[#B7DFD1] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
    >
      <div className="flex items-start gap-3.5">
        <div className="w-[88px] h-[88px] rounded-[16px] overflow-hidden bg-[#F5FBF8] border border-[#DDEBE5] shrink-0">
          <ProgramImage
            primarySrc={event.imagePath}
            fallbackSrc={event.fallbackImagePath}
            alt={event.imageAlt}
            iconKey="rangavallika"
            accent="violet"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-[#00695C] truncate">
              {event.categoryLabel}
            </span>
            {event.status && event.statusLabel && (
              <StatusBadge label={event.statusLabel} variant={event.status} />
            )}
          </div>

          <h3 className="font-display text-[15px] font-bold text-[#172B27] mt-1 leading-snug truncate">
            {event.title}
          </h3>
          <p className="text-[12.5px] leading-relaxed text-[#667873] mt-0.5 line-clamp-2">
            {event.description}
          </p>

          {(event.verifiedDate || event.verifiedVenue) && (
            <div className="mt-2 flex items-center flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-medium text-[#667873]">
              {event.verifiedDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-[#00695C]" aria-hidden="true" />
                  <span>{event.verifiedDate}</span>
                </span>
              )}
              {event.verifiedVenue && (
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 text-[#00695C]" aria-hidden="true" />
                  <span className="truncate">{event.verifiedVenue}</span>
                </span>
              )}
            </div>
          )}

          <div className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#00695C]">
            <span>View Details</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
          </div>
        </div>
      </div>
    </button>
  );
};
