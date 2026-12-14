import React from 'react';
import {
  Briefcase,
  Heart,
  Scissors,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  BEAUTICIAN_ABOUT_HIGHLIGHTS,
  BEAUTICIAN_CONTENT,
  type BeauticianAboutHighlight,
} from '../../data/beautician.ts';
import type { PastelAccent } from '../../theme/tokens.ts';
import { FoundationLogo } from '../ui/index.ts';
import { BeauticianAboutBrushBouquetIllustration } from './BeauticianArtwork.tsx';

const ABOUT_ICONS: Record<BeauticianAboutHighlight['iconKey'], LucideIcon> = {
  skill: Scissors,
  empowerment: Heart,
  jobs: Briefcase,
  community: Users,
};

const ABOUT_TONES: Record<
  PastelAccent,
  { cardBg: string; cardBorder: string; iconColor: string }
> = {
  violet: {
    cardBg: 'bg-[#F2FBF7]',
    cardBorder: 'border-[#B7DFD1]',
    iconColor: 'text-[#00695C]',
  },
  pink: {
    cardBg: 'bg-[#FFF0F7]',
    cardBorder: 'border-[#FAD0D0]',
    iconColor: 'text-[#E04F4F]',
  },
  blue: {
    cardBg: 'bg-[#EEF6FF]',
    cardBorder: 'border-[#C8E0FF]',
    iconColor: 'text-[#2563EB]',
  },
  peach: {
    cardBg: 'bg-[#FFF5EA]',
    cardBorder: 'border-[#F8D8B5]',
    iconColor: 'text-[#D97706]',
  },
  mint: {
    cardBg: 'bg-[#ECFBF3]',
    cardBorder: 'border-[#BDECCF]',
    iconColor: 'text-[#16A34A]',
  },
};

/**
 * Official About Us section for the Free Basic Beautician Training Course
 * displaying exact foundation mission copy, 2D makeup brush artwork, and four
 * colourful empowerment highlight cards.
 */
export const BeauticianAboutSection: React.FC = () => {
  return (
    <section aria-label="About Give Laurels Foundation Beautician Training">
      <div className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(255,107,107,0.18)]">
        {/* Soft pink decorative top-right halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full bg-gradient-to-br from-[#FFE4F2] to-[#E8F9F1] opacity-70"
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <FoundationLogo size="sm" shape="circle" />
            <div className="min-w-0">
              <h2 className="font-display text-[17px] sm:text-[18px] font-extrabold leading-snug text-[#172B27]">
                {BEAUTICIAN_CONTENT.aboutHeading}
              </h2>
              <p className="text-[12.5px] font-bold text-[#00695C] leading-snug">
                {BEAUTICIAN_CONTENT.aboutSubheading}
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-end gap-2">
            <div className="min-w-0 flex-1 space-y-2.5 text-[12.5px] sm:text-[13px] leading-[1.6] text-[#172B27]/90">
              <p>{BEAUTICIAN_CONTENT.aboutParagraph1}</p>
              <p>
                {BEAUTICIAN_CONTENT.aboutParagraph2Prefix}
                <strong className="font-bold text-[#D94343]">
                  {BEAUTICIAN_CONTENT.aboutParagraph2Emphasis}
                </strong>
                {BEAUTICIAN_CONTENT.aboutParagraph2Suffix}
              </p>
              <p className="text-[#49635D]">{BEAUTICIAN_CONTENT.aboutParagraph3}</p>
            </div>

            <BeauticianAboutBrushBouquetIllustration className="w-[74px] h-[90px] sm:w-[92px] sm:h-[110px] shrink-0" />
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#F2FBF7] grid grid-cols-2 gap-2.5">
            {BEAUTICIAN_ABOUT_HIGHLIGHTS.map((item) => {
              const Icon = ABOUT_ICONS[item.iconKey];
              const tone = ABOUT_TONES[item.accent];

              return (
                <div
                  key={item.id}
                  className={`rounded-[16px] border px-3 py-2.5 flex items-center gap-2.5 transition-transform active:scale-[0.98] ${tone.cardBg} ${tone.cardBorder}`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${tone.iconColor}`}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <p className="font-display text-[12px] sm:text-[12.5px] font-extrabold text-[#172B27] leading-snug">
                    {item.title}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
