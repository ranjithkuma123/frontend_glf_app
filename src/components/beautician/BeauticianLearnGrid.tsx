import React from 'react';
import {
  CheckCircle2,
  Droplets,
  Scissors,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import {
  BEAUTICIAN_CONTENT,
  BEAUTICIAN_TRAINING_MODULES,
  type BeauticianTrainingModule,
} from '../../data/beautician.ts';
import type { PastelAccent } from '../../theme/tokens.ts';
import {
  BeauticianModuleFacialIllustration,
  BeauticianModuleHairIllustration,
  BeauticianModuleSkinIllustration,
  BeauticianProgrammeTowelSpaIllustration,
} from './BeauticianArtwork.tsx';

const MODULE_ICONS: Record<BeauticianTrainingModule['iconKey'], LucideIcon> = {
  hair: Scissors,
  skin: Droplets,
  facials: Sparkles,
};

const MODULE_TONES: Record<
  PastelAccent,
  {
    iconBg: string;
    iconColor: string;
    pillBg: string;
    pillText: string;
    checkColor: string;
    borderColor: string;
  }
> = {
  violet: {
    iconBg: 'bg-[#E8F9F1]',
    iconColor: 'text-[#00695C]',
    pillBg: 'bg-[#E8F9F1]',
    pillText: 'text-[#004D40]',
    checkColor: 'text-[#00695C]',
    borderColor: 'border-[#C5E6D9]',
  },
  pink: {
    iconBg: 'bg-[#FFF0F0]',
    iconColor: 'text-[#E04F4F]',
    pillBg: 'bg-[#FFF0F0]',
    pillText: 'text-[#D94343]',
    checkColor: 'text-[#FF6B6B]',
    borderColor: 'border-[#FAD0D0]',
  },
  blue: {
    iconBg: 'bg-[#E6F5F3]',
    iconColor: 'text-[#2563EB]',
    pillBg: 'bg-[#E6F5F3]',
    pillText: 'text-[#1D4ED8]',
    checkColor: 'text-[#2563EB]',
    borderColor: 'border-[#C8E0FF]',
  },
  peach: {
    iconBg: 'bg-[#FFF0E3]',
    iconColor: 'text-[#D47A26]',
    pillBg: 'bg-[#FFF0E3]',
    pillText: 'text-[#B45309]',
    checkColor: 'text-[#D47A26]',
    borderColor: 'border-[#F8D8B5]',
  },
  mint: {
    iconBg: 'bg-[#E3F7EF]',
    iconColor: 'text-[#16834A]',
    pillBg: 'bg-[#E3F7EF]',
    pillText: 'text-[#15803D]',
    checkColor: 'text-[#16834A]',
    borderColor: 'border-[#BDECCF]',
  },
};

const getModuleIllustration = (
  iconKey: BeauticianTrainingModule['iconKey'],
): React.ReactNode => {
  if (iconKey === 'hair') {
    return (
      <BeauticianModuleHairIllustration className="w-[82px] h-[76px] sm:w-[96px] sm:h-[90px]" />
    );
  }
  if (iconKey === 'skin') {
    return (
      <BeauticianModuleSkinIllustration className="w-[82px] h-[76px] sm:w-[96px] sm:h-[90px]" />
    );
  }
  return (
    <BeauticianModuleFacialIllustration className="w-[82px] h-[76px] sm:w-[96px] sm:h-[90px]" />
  );
};

/**
 * Official Training Programme section presenting the three beginner-friendly
 * Basic Beautician curriculum modules with animated 2D illustrations and all
 * five exact topics each.
 */
export const BeauticianLearnGrid: React.FC = () => {
  return (
    <section aria-label="Our training programme" className="space-y-3.5">
      <div className="flex items-end justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[1.5px] w-6 bg-[#FF6B6B]/55 rounded-full" />
            <p className="font-display text-[10.5px] font-extrabold tracking-[0.08em] text-[#D94343]">
              {BEAUTICIAN_CONTENT.programmeKicker}
            </p>
            <span aria-hidden="true" className="h-[1.5px] w-6 bg-[#FF6B6B]/55 rounded-full" />
          </div>
          <h2 className="font-display text-[18px] sm:text-[19px] font-extrabold leading-snug text-[#172B27] mt-1 [text-wrap:balance]">
            {BEAUTICIAN_CONTENT.programmeHeading}
          </h2>
          <p className="text-[12.5px] leading-relaxed text-[#5A726C] mt-1">
            {BEAUTICIAN_CONTENT.programmeIntro}
          </p>
        </div>

        <BeauticianProgrammeTowelSpaIllustration className="w-[80px] h-[54px] sm:w-[96px] sm:h-[64px] shrink-0" />
      </div>

      <div className="space-y-3">
        {BEAUTICIAN_TRAINING_MODULES.map((module) => {
          const Icon = MODULE_ICONS[module.iconKey];
          const tone = MODULE_TONES[module.accent];
          const moduleNumberLabel = `Module ${Number(module.number) || module.number}`;

          return (
            <article
              key={module.id}
              className={`gtst-card-enter rounded-[24px] bg-white border p-4 shadow-[0_14px_32px_-18px_rgba(0,105,92,0.2)] ${tone.borderColor}`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center ${tone.iconBg} ${tone.iconColor}`}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold leading-none ${tone.pillBg} ${tone.pillText}`}
                  >
                    {moduleNumberLabel}
                  </span>
                  <h3 className="font-display text-[15.5px] sm:text-[16px] font-extrabold text-[#172B27] leading-snug mt-1">
                    {module.title}
                  </h3>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[#F2FBF7] flex items-center justify-between gap-2.5">
                <ul className="min-w-0 flex-1 space-y-2">
                  {module.topics.map((topic) => (
                    <li
                      key={topic}
                      className="flex items-start gap-2 text-[12.5px] sm:text-[13px] leading-snug text-[#172B27] font-medium"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 mt-0.5 ${tone.checkColor}`}
                        strokeWidth={2.3}
                        aria-hidden="true"
                      />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>

                {getModuleIllustration(module.iconKey)}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
