import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Flower2,
  Loader2,
  MapPin,
} from 'lucide-react';
import type { FoundationEventRecord } from '../../data/events.ts';
import {
  isInAppBrowserProgram,
  type InAppBrowserRequest,
} from '../../services/inAppBrowserPolicy.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';
import { StatusBadge } from '../ui/index.ts';

export interface FeaturedEventCardProps {
  event: FoundationEventRecord;
  onViewEvent: (eventId: string) => void;
  onOpenInAppBrowser?: (request: InAppBrowserRequest) => void;
}

/**
 * Prominent featured event card showcasing Rangavallika with genuine Rangoli
 * photography, verified category/status metadata, independent View Event navigation,
 * and embedded in-app Register Now action with duplicate-tap protection.
 */
export const FeaturedEventCard: React.FC<FeaturedEventCardProps> = ({
  event,
  onViewEvent,
  onOpenInAppBrowser,
}) => {
  const [isOpeningRegistration, setIsOpeningRegistration] = useState(false);
  const cooldownRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cooldownRef.current !== null) {
        window.clearTimeout(cooldownRef.current);
      }
    };
  }, []);

  const handleInAppRegisterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isOpeningRegistration || !event.registrationUrl) return;
    if (!onOpenInAppBrowser || !isInAppBrowserProgram(event.id)) return;

    setIsOpeningRegistration(true);
    onOpenInAppBrowser({
      url: event.registrationUrl,
      title: `${event.title} Registration`,
      programId: event.id,
    });
    cooldownRef.current = window.setTimeout(() => {
      setIsOpeningRegistration(false);
    }, 900);
  };

  const handleExternalRegisterClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    if (isOpeningRegistration) {
      e.preventDefault();
      return;
    }

    setIsOpeningRegistration(true);
    cooldownRef.current = window.setTimeout(() => {
      setIsOpeningRegistration(false);
    }, 1800);
  };

  return (
    <article className="relative overflow-hidden rounded-[26px] bg-white border border-[#B7DFD1] p-4 shadow-[0_16px_36px_-18px_rgba(0,105,92,0.28)]">
      {/* Clickable image and summary opens Rangavallika detail screen without triggering registration */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onViewEvent(event.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onViewEvent(event.id);
          }
        }}
        aria-label={`View ${event.title} event details`}
        className="cursor-pointer rounded-[18px] active:scale-[0.99] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
      >
        {/* 16:9 Featured Event Artwork */}
        <div className="relative aspect-[16/9] w-full rounded-[18px] overflow-hidden bg-[#F5FBF8] border border-[#DDEBE5]">
          <ProgramImage
            primarySrc={event.imagePath}
            fallbackSrc={event.fallbackImagePath}
            alt={event.imageAlt}
            iconKey="rangavallika"
            accent="pink"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#172B27]/45 to-transparent"
            aria-hidden="true"
          />
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/92 backdrop-blur-xs text-[#004D40] font-display text-[10.5px] font-extrabold tracking-[0.04em] shadow-[0_6px_16px_-6px_rgba(0,77,64,0.35)]">
            <Flower2 className="h-3.5 w-3.5 text-[#00695C]" strokeWidth={2.2} aria-hidden="true" />
            <span>FEATURED EVENT</span>
          </span>
        </div>

        {/* Category & Status Row */}
        <div className="mt-3.5 flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-[#FFF0F0] text-[#D94343] text-[11px] font-bold leading-none">
            {event.categoryLabel}
          </span>
          {event.status && event.statusLabel && (
            <StatusBadge label={event.statusLabel} variant={event.status} />
          )}
        </div>

        {/* Title, Subtitle & Description */}
        <div className="mt-2.5">
          <h3 className="font-display text-[19px] font-extrabold tracking-tight text-[#172B27] leading-snug">
            {event.title}
          </h3>
          {event.subtitle && (
            <p className="font-display text-[13px] font-semibold italic text-[#00695C] mt-0.5">
              {event.subtitle}
            </p>
          )}
          <p className="text-[13.5px] leading-relaxed text-[#667873] mt-1.5">
            {event.description}
          </p>
        </div>

        {/* Verified Date / Venue Row (Rendered only if verified values exist) */}
        {(event.verifiedDate || event.verifiedVenue) && (
          <div className="mt-3.5 rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] p-3 flex flex-wrap gap-x-4 gap-y-2">
            {event.verifiedDate && (
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#172B27]">
                <Calendar className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                <span>{event.verifiedDate}</span>
              </div>
            )}
            {event.verifiedVenue && (
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#172B27]">
                <MapPin className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                <span>{event.verifiedVenue}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Independent Action Buttons */}
      <div
        className={`mt-4 grid gap-2.5 ${
          event.registrationUrl ? 'grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {event.registrationUrl &&
          (onOpenInAppBrowser && isInAppBrowserProgram(event.id) ? (
            <button
              type="button"
              onClick={handleInAppRegisterClick}
              disabled={isOpeningRegistration}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-2xl font-display text-[13px] font-semibold text-white whitespace-nowrap bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_20px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                isOpeningRegistration
                  ? 'opacity-75 pointer-events-none'
                  : 'hover:brightness-105 active:scale-[0.97]'
              }`}
            >
              {isOpeningRegistration ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Opening...</span>
                </>
              ) : (
                <>
                  <span>Register Now</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                </>
              )}
            </button>
          ) : (
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleExternalRegisterClick}
              aria-disabled={isOpeningRegistration}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-2xl font-display text-[13px] font-semibold text-white whitespace-nowrap bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_20px_-8px_rgba(0,105,92,0.5)] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                isOpeningRegistration
                  ? 'opacity-75 pointer-events-none'
                  : 'hover:brightness-105 active:scale-[0.97]'
              }`}
            >
              {isOpeningRegistration ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Opening...</span>
                </>
              ) : (
                <>
                  <span>Register Now</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                </>
              )}
            </a>
          ))}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewEvent(event.id);
          }}
          className="inline-flex items-center justify-center min-h-[46px] px-3.5 py-2.5 rounded-2xl bg-white border-[1.5px] border-[#00695C] font-display text-[13px] font-semibold text-[#00695C] whitespace-nowrap transition-colors hover:bg-[#F5FBF8] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          View Event
        </button>
      </div>
    </article>
  );
};
