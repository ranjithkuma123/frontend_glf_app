import React, { useId } from 'react';
import {
  Award,
  MonitorCheck,
  Search,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import {
  HOME_ABOUT_INITIATIVES,
  HOME_ABOUT_US,
  type HomeAboutInitiative,
} from '../../data/home.ts';
import { FoundationLogo } from '../ui/index.ts';
import {
  CareerDevelopmentCartoonIcon,
  DigitalAssessmentCartoonIcon,
  MeritScholarshipsCartoonIcon,
  TalentSearchCartoonIcon,
  type CartoonIconProps,
} from './icons/index.ts';

const ABOUT_HERO_ILLUSTRATION = '/assets/home/hero-graduation-illustration.png';

const INITIATIVE_ICONS: Record<HomeAboutInitiative['iconKey'], LucideIcon> = {
  talent: Search,
  assessment: MonitorCheck,
  scholarships: Award,
  career: TrendingUp,
};

const INITIATIVE_CARTOONS: Record<
  HomeAboutInitiative['iconKey'],
  React.FC<CartoonIconProps>
> = {
  talent: TalentSearchCartoonIcon,
  assessment: DigitalAssessmentCartoonIcon,
  scholarships: MeritScholarshipsCartoonIcon,
  career: CareerDevelopmentCartoonIcon,
};

const INITIATIVE_STYLES: Record<
  HomeAboutInitiative['accent'],
  {
    cardSurface: string;
    border: string;
    iconBadge: string;
    waveStart: string;
    waveEnd: string;
  }
> = {
  violet: {
    cardSurface: 'from-white via-[#F2FBF7] to-[#F2FBF7]',
    border: 'border-[#B7DFD1]',
    iconBadge: 'bg-gradient-to-br from-[#00897B] to-[#00695C] shadow-[0_6px_14px_-4px_rgba(0,105,92,0.5)]',
    waveStart: '#80CBC4',
    waveEnd: '#00897B',
  },
  blue: {
    cardSurface: 'from-white via-[#F5FAFF] to-[#E5F3FF]',
    border: 'border-[#BAE6FD]',
    iconBadge: 'bg-gradient-to-br from-[#38BDF8] to-[#2563EB] shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)]',
    waveStart: '#7DD3FC',
    waveEnd: '#06B6D4',
  },
  pink: {
    cardSurface: 'from-white via-[#FFF7FB] to-[#FFF0F0]',
    border: 'border-[#FFD6D6]',
    iconBadge: 'bg-gradient-to-br from-[#FF8585] to-[#FF6B6B] shadow-[0_6px_14px_-4px_rgba(255,107,107,0.45)]',
    waveStart: '#FFB3B3',
    waveEnd: '#FF6B6B',
  },
  emerald: {
    cardSurface: 'from-white via-[#F4FDF9] to-[#DDF8EC]',
    border: 'border-[#A7F3D0]',
    iconBadge: 'bg-gradient-to-br from-[#34D399] to-[#10B981] shadow-[0_6px_14px_-4px_rgba(16,185,129,0.45)]',
    waveStart: '#6EE7B7',
    waveEnd: '#10B981',
  },
};

/**
 * Redesigned Home tab About Us section featuring:
 * - Pastel lavender/white hero banner with violet & pink waves, official
 *   foundation logo, tagline pill, and floating graduation/books/laurel artwork
 * - High-contrast foundation mission & social welfare description with violet
 *   accent divider
 * - Four colour-coded 2D cartoon initiative cards (Talent Search, Digital
 *   Assessment Platform, Merit Scholarships, Career Development)
 */
export const HomeAboutUsSection: React.FC = () => {
  const uid = useId().replace(/:/g, '');

  return (
    <section
      aria-label="About Give Laurels Foundation of India"
      className="space-y-4"
    >
      {/* 1. About Us Hero Banner (matching Our ISO Certifications rich violet/magenta/gold style) */}
      <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(125deg,#004D40_0%,#00695C_44%,#00796B_78%,#00897B_100%)] p-4 sm:p-5 text-white ring-1 ring-inset ring-white/20 shadow-[0_18px_40px_-14px_rgba(0,105,92,0.52)]">
        {/* Magenta / Pink & Soft Violet Ambient Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0"
          style={{
            background:
              'radial-gradient(58% 85% at 96% 18%, rgba(255,107,107,0.46) 0%, rgba(0,105,92,0) 70%), radial-gradient(46% 70% at 8% 12%, rgba(0,105,92,0.34) 0%, rgba(0,105,92,0) 68%)',
          }}
        />

        {/* Flowing Purple/Magenta & Gold-to-Pink Decorative Bottom Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 62"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-11 w-full"
        >
          <defs>
            <linearGradient id={`about-hero-w1-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00897B" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#FF6B6B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#00695C" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id={`about-hero-w2-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#FF6B6B" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#00897B" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path
            d="M0 30 C 90 56, 175 18, 285 38 C 345 48, 390 28, 420 20 L 420 62 L 0 62 Z"
            fill={`url(#about-hero-w1-${uid})`}
          />
          <path
            d="M175 62 C 230 34, 290 36, 375 56 L 420 62 Z"
            fill={`url(#about-hero-w2-${uid})`}
          />
        </svg>

        {/* Foreground Identity & Tagline (spaced safely left of illustration) */}
        <div className="relative z-10 pr-[92px] min-[390px]:pr-[108px] sm:pr-[138px]">
          <div className="flex items-center gap-3">
            <FoundationLogo
              size="md"
              shape="circle"
              className="h-12 w-12 sm:h-14 sm:w-14 border-white/70 shadow-[0_10px_24px_-8px_rgba(0,77,64,0.5)]"
            />
            <div className="min-w-0 flex-1">
              <span className="inline-block px-3 py-0.5 rounded-full bg-white/18 border border-white/30 backdrop-blur-xs text-white font-display text-[10px] sm:text-[10.5px] font-extrabold tracking-[0.09em]">
                {HOME_ABOUT_US.sectionLabel}
              </span>
              <h2 className="font-display text-[14.5px] sm:text-[17px] font-extrabold leading-[1.2] tracking-[-0.02em] text-white mt-1.5 drop-shadow-[0_2px_8px_rgba(0,77,64,0.3)]">
                {HOME_ABOUT_US.organizationName}
              </h2>
            </div>
          </div>

          {/* Frosted Glass Highlighted Tagline Pill */}
          <div className="mt-3 inline-block max-w-full rounded-full bg-white/16 backdrop-blur-xs border border-white/28 px-3.5 py-1.5">
            <p className="font-display text-[11.5px] sm:text-[12.5px] font-semibold italic leading-snug text-[#F5FBF8]">
              {HOME_ABOUT_US.tagline}
            </p>
          </div>
        </div>

        {/* Right-Side Floating Graduation Cap, Books & Laurel Branches Illustration */}
        <img
          src={ABOUT_HERO_ILLUSTRATION}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="cartoon-anim-cap pointer-events-none select-none absolute -right-1 bottom-1 sm:right-2 sm:top-1/2 sm:-translate-y-1/2 z-10 w-[94px] min-[390px]:w-[108px] sm:w-[134px] h-auto object-contain drop-shadow-[0_14px_22px_rgba(0,77,64,0.48)]"
        />
      </div>

      {/* 2. Foundation Identity & Mission Description */}
      <div className="px-1 space-y-2.5">
        <p className="font-display text-[14px] sm:text-[15px] font-extrabold leading-[1.45] text-[#172B27]">
          {HOME_ABOUT_US.identityLine}
        </p>
        <p className="text-[13px] sm:text-[13.5px] font-semibold leading-[1.58] text-[#00695C]">
          {HOME_ABOUT_US.commitmentLine}
        </p>
        {HOME_ABOUT_US.paragraphs.map((paragraph) => (
          <p
            key={paragraph}
            className="text-[13px] sm:text-[13.5px] leading-[1.64] text-[#235C54]"
          >
            {paragraph}
          </p>
        ))}

        {/* Elegant Centered Violet Accent Divider */}
        <div
          aria-hidden="true"
          className="pt-1.5 flex items-center justify-center gap-3"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B7DFD1]/70" />
          <span className="h-[3px] w-14 rounded-full bg-gradient-to-r from-[#00897B] via-[#00695C] to-[#FF6B6B]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B7DFD1]/70" />
        </div>
      </div>

      {/* 3. Four Colourful 2D Cartoon Initiative Cards */}
      <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-3">
        {HOME_ABOUT_INITIATIVES.map((item) => {
          const BadgeIcon = INITIATIVE_ICONS[item.iconKey];
          const CartoonArt = INITIATIVE_CARTOONS[item.iconKey];
          const style = INITIATIVE_STYLES[item.accent];
          const waveGradId = `init-wave-${item.id}-${uid}`;

          return (
            <article
              key={item.id}
              className={`group relative overflow-hidden rounded-[22px] bg-gradient-to-br ${style.cardSurface} border ${style.border} p-3.5 shadow-[0_12px_26px_-16px_rgba(0,105,92,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-14px_rgba(0,105,92,0.26)] active:scale-[0.98] flex flex-col justify-between`}
            >
              {/* Subtle Bottom-Right Pastel Colour Wave */}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 44"
                preserveAspectRatio="none"
                className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-7 w-full"
              >
                <defs>
                  <linearGradient id={waveGradId} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={style.waveStart} stopOpacity="0.24" />
                    <stop offset="55%" stopColor={style.waveStart} stopOpacity="0.52" />
                    <stop offset="100%" stopColor={style.waveEnd} stopOpacity="0.62" />
                  </linearGradient>
                </defs>
                <path
                  d="M28 44 C 86 40, 140 24, 200 6 L 200 44 Z"
                  fill={`url(#${waveGradId})`}
                />
              </svg>

              {/* Top Visual Row: Glossy Icon Container + Animated 2D Cartoon Illustration */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <span
                  aria-hidden="true"
                  className={`h-9 w-9 sm:h-10 sm:w-10 rounded-[12px] text-white flex items-center justify-center shrink-0 ${style.iconBadge}`}
                >
                  <BadgeIcon className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </span>

                <div className="h-[60px] w-[70px] sm:h-[72px] sm:w-[84px] shrink-0 -mt-1 -mr-1 transition-transform duration-200 ease-out group-hover:scale-105">
                  <CartoonArt className="h-full w-full" />
                </div>
              </div>

              {/* Heading & Description */}
              <div className="relative z-10 mt-2 pb-1.5">
                <h3 className="font-display text-[13.5px] sm:text-[14.5px] font-extrabold text-[#172B27] leading-snug">
                  {item.title}
                </h3>
                <p className="text-[11.5px] sm:text-[12px] leading-[1.5] text-[#286961] mt-1">
                  {item.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
