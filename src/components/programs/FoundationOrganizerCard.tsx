import React from 'react';
import { FOUNDATION_IDENTITY } from '../../data/foundation.ts';
import { FoundationLogo } from '../ui/index.ts';

/**
 * Reusable foundation organizer identity card displayed at the bottom of
 * program detail screens using the original unmodified foundation logo.
 */
export const FoundationOrganizerCard: React.FC = () => {
  return (
    <section
      aria-label="Program organizer"
      className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_8px_22px_-14px_rgba(0,105,92,0.12)]"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667873]">
        Organized by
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
  );
};
