import React from 'react';
import { ChevronRight } from 'lucide-react';
import { FOUNDATION_PROGRAMS } from '../data/foundation.ts';
import type { InAppBrowserRequest } from '../services/inAppBrowserPolicy.ts';
import type { FoundationProgram, TabId } from '../types/foundation.ts';
import { FeaturedProgramCard } from '../components/home/FeaturedProgramCard.tsx';
import { FeaturedProgramsBanner } from '../components/home/FeaturedProgramsBanner.tsx';
import { HomeAboutUsSection } from '../components/home/HomeAboutUsSection.tsx';
import { HomeContactUsSection } from '../components/home/HomeContactUsSection.tsx';
import { HomeHeroCarousel } from '../components/home/HomeHeroCarousel.tsx';
import { HomeIsoCertificationsSection } from '../components/home/HomeIsoCertificationsSection.tsx';
import {
  CsrCartoonIcon,
  EventsCartoonIcon,
  ProgramsCartoonIcon,
  UpdatesCartoonIcon,
  type CartoonIconProps,
} from '../components/home/icons/index.ts';
import { SectionHeader } from '../components/ui/index.ts';

export interface HomeScreenProps {
  onNavigate: (tab: TabId) => void;
  onSelectProgram: (program: FoundationProgram) => void;
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

const QUICK_ACCESS_ITEMS: ReadonlyArray<{
  tab: TabId;
  title: string;
  caption: string;
  backdropClass: string;
  cardTintClass: string;
  wavePrimary: string;
  waveSecondary: string;
  watermarkSrc: string;
  watermarkClassName: string;
  CartoonIcon: React.FC<CartoonIconProps>;
}> = [
  {
    tab: 'programs',
    title: 'Programs',
    caption: `${FOUNDATION_PROGRAMS.length} initiatives`,
    backdropClass: 'bg-[#E8F9F1]/90 ring-1 ring-[#B7DFD1]',
    cardTintClass: 'from-white via-white to-[#F2FBF7]',
    wavePrimary: '#00695C',
    waveSecondary: '#B7DFD1',
    watermarkSrc: '/assets/home/watermark-programs.png',
    watermarkClassName: '-right-1.5 -bottom-2 w-[72px] sm:w-[80px] opacity-[0.10]',
    CartoonIcon: ProgramsCartoonIcon,
  },
  {
    tab: 'events',
    title: 'Events',
    caption: 'Schedules & drives',
    backdropClass: 'bg-[#FFF0F0]/90 ring-1 ring-[#FAD0D0]',
    cardTintClass: 'from-white via-white to-[#FFF7F7]',
    wavePrimary: '#FF6B6B',
    waveSecondary: '#FAD0D0',
    watermarkSrc: '/assets/home/watermark-events.png',
    watermarkClassName: '-right-1 -bottom-2 w-[68px] sm:w-[76px] opacity-[0.10]',
    CartoonIcon: EventsCartoonIcon,
  },
  {
    tab: 'updates',
    title: 'Updates',
    caption: 'Exams & notices',
    backdropClass: 'bg-[#FFF8E1]/95 ring-1 ring-[#F7DF94]',
    cardTintClass: 'from-white via-white to-[#FFFDF4]',
    wavePrimary: '#FFC107',
    waveSecondary: '#FFE082',
    watermarkSrc: '/assets/home/watermark-updates.png',
    watermarkClassName: '-right-1 -bottom-1.5 w-[70px] sm:w-[78px] opacity-[0.10]',
    CartoonIcon: UpdatesCartoonIcon,
  },
  {
    tab: 'csr',
    title: 'CSR',
    caption: 'Partner with us',
    backdropClass: 'bg-[#E8F9F1]/90 ring-1 ring-[#B8E6CB]',
    cardTintClass: 'from-white via-white to-[#F2FDF7]',
    wavePrimary: '#16834A',
    waveSecondary: '#A7F3D0',
    watermarkSrc: '/assets/home/watermark-csr.png',
    watermarkClassName: '-right-1.5 -bottom-1.5 w-[76px] sm:w-[84px] opacity-[0.10]',
    CartoonIcon: CsrCartoonIcon,
  },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onSelectProgram,
  onOpenInAppBrowser,
}) => {
  return (
    <div className="space-y-6 pb-2">
      {/* Full-Width 3-Slide Hero Carousel (Our Mission, Our Vision, Our Core Focus Areas) */}
      <HomeHeroCarousel onNavigate={onNavigate} />

      {/* Quick Access Grid — Four Colourful 2D Cartoon Cards */}
      <section aria-label="Quick access">
        <SectionHeader
          title="Quick Access"
          subtitle="Jump straight to programs, schedules, and partnerships"
          className="mb-3.5"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {QUICK_ACCESS_ITEMS.map((item) => {
            const { CartoonIcon } = item;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className={`group relative overflow-hidden h-full min-h-[148px] flex flex-col justify-between rounded-[22px] bg-gradient-to-br ${item.cardTintClass} border border-[#DDEBE5] p-3.5 text-left shadow-[0_10px_26px_-14px_rgba(0,77,64,0.14)] transition-all duration-200 hover:border-[#B7DFD1] hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]`}
              >
                {/* Subtle Watermark Accent Layer */}
                <img
                  src={item.watermarkSrc}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className={`pointer-events-none select-none absolute z-0 h-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105 ${item.watermarkClassName}`}
                />

                {/* Signature Bottom-Right Curved Colour Wave */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 42"
                  preserveAspectRatio="none"
                  className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-[1] h-7 w-full"
                >
                  <path
                    d="M36 42 C 92 40, 130 14, 180 4 L 180 42 Z"
                    fill={item.waveSecondary}
                    fillOpacity="0.6"
                  />
                  <path
                    d="M84 42 C 128 38, 152 22, 180 14 L 180 42 Z"
                    fill={item.wavePrimary}
                    fillOpacity="0.22"
                  />
                </svg>

                {/* Foreground Animated 2D Cartoon Illustration & Circular Arrow Button */}
                <div className="relative z-10 flex items-center justify-between gap-1.5 w-full">
                  <span
                    className={`h-[66px] w-[74px] sm:h-[70px] sm:w-[78px] rounded-[20px] p-1 flex items-center justify-center shrink-0 transition-transform duration-200 ease-out group-hover:scale-[1.07] group-active:scale-[0.95] ${item.backdropClass}`}
                  >
                    <CartoonIcon className="h-full w-full" />
                  </span>
                  <span className="h-7 w-7 rounded-full bg-white border border-[#DDEBE5] text-[#172B27] shadow-[0_4px_12px_-4px_rgba(0,77,64,0.18)] flex items-center justify-center shrink-0 transition-all duration-150 group-hover:bg-[#E8F9F1] group-hover:border-[#B7DFD1] group-hover:text-[#00695C] group-hover:translate-x-0.5">
                    <ChevronRight className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
                  </span>
                </div>

                {/* Foreground Heading & Subtitle */}
                <div className="relative z-10 mt-3 min-w-0 pr-3 pb-1">
                  <p className="font-display text-[15px] font-extrabold text-[#172B27] leading-snug truncate">
                    {item.title}
                  </p>
                  <p className="text-[11.5px] font-medium text-[#667873] mt-0.5 truncate">
                    {item.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Our Programs Section */}
      <section aria-label="Featured programs" className="space-y-4">
        <FeaturedProgramsBanner
          totalPrograms={FOUNDATION_PROGRAMS.length}
          onViewAll={() => onNavigate('programs')}
        />

        <div className="grid grid-cols-1 min-[375px]:grid-cols-2 gap-3 sm:gap-4 items-stretch">
          {FOUNDATION_PROGRAMS.map((program) => (
            <FeaturedProgramCard
              key={program.id}
              program={program}
              onViewMore={onSelectProgram}
              onOpenInAppBrowser={onOpenInAppBrowser}
            />
          ))}
        </div>
      </section>

      {/* About Us Section */}
      <HomeAboutUsSection />

      {/* Our ISO Certifications Section */}
      <HomeIsoCertificationsSection onOpenInAppBrowser={onOpenInAppBrowser} />

      {/* Contact Us Section */}
      <HomeContactUsSection />
    </div>
  );
};
