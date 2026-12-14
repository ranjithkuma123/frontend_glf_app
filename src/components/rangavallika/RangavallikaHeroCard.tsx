import React from 'react';
import { Flower2 } from 'lucide-react';
import { RANGAVALLIKA_CONTENT } from '../../data/rangavallika.ts';
import { ProgramImage } from '../programs/ProgramImage.tsx';
import { RangavallikaHeroMandalaDiyaIllustration } from './RangavallikaArtwork.tsx';

/**
 * Royal-purple and magenta cultural festival hero card featuring genuine
 * traditional Rangoli / Muggulu photography, ornate typography, and animated
 * floral mandala + glowing diya oil lamp artwork.
 */
export const RangavallikaHeroCard: React.FC = () => {
  return (
    <section
      aria-label="Rangavallika event overview"
      className="gtst-card-enter relative overflow-hidden rounded-[26px] p-3.5 sm:p-4 text-white ring-1 ring-inset ring-white/25 shadow-[0_18px_40px_-16px_rgba(0,105,92,0.58)] bg-gradient-to-br from-[#004D40] via-[#00695C] to-[#1FA291]"
    >
      {/* Subtle pink and lavender decorative halos */}
      <div
        className="pointer-events-none absolute -top-12 -right-10 h-44 w-44 rounded-full bg-[#FF71C8]/25 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#E8F9F1]/15 blur-2xl"
        aria-hidden="true"
      />

      {/* Ornamental inner border accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-[21px] border border-[#FDE047]/25"
      />

      <div className="relative z-10">
        {/* 16:9 Traditional Rangoli / Muggulu Photography */}
        <div className="relative aspect-[16/10] w-full rounded-[18px] overflow-hidden border border-white/30 bg-white/10 shadow-[0_12px_26px_-12px_rgba(0,77,64,0.48)]">
          <ProgramImage
            primarySrc={RANGAVALLIKA_CONTENT.primaryImagePath}
            fallbackSrc={RANGAVALLIKA_CONTENT.fallbackImagePath}
            alt={RANGAVALLIKA_CONTENT.imageAlt}
            iconKey="rangavallika"
            accent="pink"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D5B50]/60 to-transparent"
            aria-hidden="true"
          />
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#004D40] font-display text-[10px] sm:text-[10.5px] font-extrabold tracking-[0.05em] shadow-[0_6px_16px_-6px_rgba(0,77,64,0.38)]">
            <Flower2 className="h-3.5 w-3.5 text-[#F47B20]" strokeWidth={2.3} aria-hidden="true" />
            <span>{RANGAVALLIKA_CONTENT.categoryLabel}</span>
          </span>
        </div>

        {/* Event Title, Subtitle, Short Intro & Animated Mandala Diya */}
        <div className="mt-3.5 flex items-end justify-between gap-2">
          <div className="min-w-0 flex-1 pr-1">
            <h1 className="font-display text-[23px] sm:text-[26px] font-black tracking-[0.02em] leading-none text-[#FFE66D] drop-shadow-[0_2px_10px_rgba(0,77,64,0.42)]">
              {RANGAVALLIKA_CONTENT.title}
            </h1>
            <p className="font-display text-[13.5px] sm:text-[14.5px] font-bold italic text-white mt-1.5 leading-snug">
              {RANGAVALLIKA_CONTENT.subtitle}
            </p>
            <p className="text-[12px] sm:text-[12.5px] leading-relaxed text-[#E8F9F1] mt-2">
              {RANGAVALLIKA_CONTENT.intro}
            </p>
          </div>

          <RangavallikaHeroMandalaDiyaIllustration className="w-[84px] h-[78px] sm:w-[102px] sm:h-[94px] shrink-0" />
        </div>
      </div>
    </section>
  );
};
