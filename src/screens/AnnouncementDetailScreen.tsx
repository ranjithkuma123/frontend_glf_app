import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { FOUNDATION_IDENTITY } from '../data/foundation.ts';
import {
  formatUpdateDate,
  UPDATE_CATEGORY_ACCENT,
  type FoundationUpdateRecord,
} from '../data/updates.ts';
import type { PastelAccent } from '../theme/tokens.ts';
import type { TabId } from '../types/foundation.ts';
import {
  FoundationLogo,
  PrimaryButton,
  SecondaryButton,
} from '../components/ui/index.ts';

const ACCENT_STYLES: Record<PastelAccent, string> = {
  violet: 'bg-[#E8F9F1] text-[#00695C]',
  pink: 'bg-[#FFF0F0] text-[#D94343]',
  blue: 'bg-[#E6F5F3] text-[#3B6FD8]',
  peach: 'bg-[#FFF0E3] text-[#D47A26]',
  mint: 'bg-[#E3F7EF] text-[#16834A]',
};

export interface AnnouncementDetailScreenProps {
  update: FoundationUpdateRecord;
  onBack: () => void;
  onNavigate: (tab: TabId) => void;
}

/**
 * Reusable Stage-9 Announcement Detail Screen (/updates/:updateId).
 * Renders complete verified announcement details without inventing missing fields.
 */
export const AnnouncementDetailScreen: React.FC<
  AnnouncementDetailScreenProps
> = ({ update, onBack, onNavigate }) => {
  const [imageFailed, setImageFailed] = useState(false);
  const formattedDate = formatUpdateDate(update.publishedAt);
  const categoryTone = ACCENT_STYLES[UPDATE_CATEGORY_ACCENT[update.category]];
  const showImage = Boolean(update.imageUrl) && !imageFailed;

  const hasValidExternalUrl =
    Boolean(update.externalActionUrl) &&
    /^https?:\/\//i.test(update.externalActionUrl ?? '');

  return (
    <div className="space-y-4 animate-screen-enter">
      {/* Main Announcement Content Card */}
      <article
        className={`rounded-[26px] bg-white border p-5 shadow-[0_12px_30px_-16px_rgba(0,105,92,0.18)] ${
          update.important ? 'border-[#26A69A]' : 'border-[#DDEBE5]'
        }`}
      >
        {showImage && (
          <div className="mb-4 aspect-[16/9] w-full rounded-[18px] overflow-hidden bg-[#F5FBF8] border border-[#DDEBE5]">
            <img
              src={update.imageUrl}
              alt={update.imageAlt ?? update.title}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Category, Optional Notice Badges, and Verified Date */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-xl text-[11px] font-bold leading-none ${categoryTone}`}
            >
              {update.category}
            </span>

            {update.important && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FFF0F0] text-[#C93B3B] text-[11px] font-bold leading-none">
                <AlertCircle
                  className="h-3 w-3 shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span>Important Notice</span>
              </span>
            )}

            {update.isNew && (
              <span className="inline-flex items-center px-2 py-1 rounded-xl bg-[#00695C] text-white text-[11px] font-bold leading-none">
                New
              </span>
            )}
          </div>

          {formattedDate && (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#667873] tabular-nums">
              <Calendar
                className="h-3.5 w-3.5 text-[#26A69A] shrink-0"
                aria-hidden="true"
              />
              <span>{formattedDate}</span>
            </span>
          )}
        </div>

        <h2 className="font-display text-[20px] font-bold text-[#172B27] leading-snug mt-3.5">
          {update.title}
        </h2>

        {update.summary && (
          <p className="text-[13.5px] font-medium leading-relaxed text-[#00695C] bg-[#F5FBF8] border border-[#E8F9F1] rounded-[16px] px-3.5 py-3 mt-3.5">
            {update.summary}
          </p>
        )}

        {update.content.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#FFFDF6] space-y-3">
            {update.content.map((paragraph, index) => (
              <p
                key={index}
                className="text-[14px] leading-relaxed text-[#172B27]/90"
              >
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {/* Optional Verified Registration / Information Action */}
        {(hasValidExternalUrl || update.internalTargetTab) && (
          <div className="mt-5 pt-4 border-t border-[#FFFDF6] flex flex-col gap-2.5">
            {hasValidExternalUrl && update.externalActionUrl && (
              <a
                href={update.externalActionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full px-5 py-3 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[14px] font-semibold tracking-[-0.01em] shadow-[0_10px_22px_-8px_rgba(0,105,92,0.52)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <span>{update.externalActionLabel ?? 'Open Official Link'}</span>
                <ExternalLink
                  className="h-4 w-4 shrink-0"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </a>
            )}

            {update.internalTargetTab && (
              <PrimaryButton
                fullWidth
                onClick={() => onNavigate(update.internalTargetTab!)}
                rightIcon={
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                }
              >
                {update.internalTargetLabel ?? 'View Related Section'}
              </PrimaryButton>
            )}
          </div>
        )}
      </article>

      {/* Official Publisher Identity Card */}
      <section
        aria-label="Announcement publisher"
        className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_8px_22px_-14px_rgba(0,105,92,0.12)]"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667873]">
          Published by
        </p>
        <div className="mt-2.5 flex items-center gap-3.5">
          <FoundationLogo size="md" shape="circle" />
          <div className="min-w-0">
            <p className="font-display text-[14px] font-bold text-[#172B27] leading-snug">
              {FOUNDATION_IDENTITY.organizationName}
            </p>
            <p className="text-[12px] font-semibold text-[#172B27] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.legalIdentity}
            </p>
            <p className="text-[11.5px] text-[#667873] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.commitmentLine}
            </p>
            <p className="text-[12px] font-medium text-[#00695C] mt-1">
              “{FOUNDATION_IDENTITY.tagline}”
            </p>
          </div>
        </div>
      </section>

      {/* Back to Updates Action */}
      <div className="pt-1">
        <SecondaryButton
          fullWidth
          onClick={onBack}
          leftIcon={
            <ArrowLeft className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          }
        >
          Back to Updates
        </SecondaryButton>
      </div>
    </div>
  );
};
