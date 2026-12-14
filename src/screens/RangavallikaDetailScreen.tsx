import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  CalendarDays,
  ExternalLink,
  Flower2,
  Info,
  Lightbulb,
  Loader2,
  Palette,
  Star,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { FOUNDATION_IDENTITY } from '../data/foundation.ts';
import {
  RANGAVALLIKA_BENEFITS,
  RANGAVALLIKA_CONTENT,
  RANGAVALLIKA_HIGHLIGHTS,
  type RangavallikaHighlight,
} from '../data/rangavallika.ts';
import type { InAppBrowserRequest } from '../services/inAppBrowserPolicy.ts';
import {
  RangavallikaAboutKalashIllustration,
  RangavallikaCtaHeritageArchIllustration,
  RangavallikaWomanDrawingIllustration,
} from '../components/rangavallika/RangavallikaArtwork.tsx';
import { RangavallikaHeroCard } from '../components/rangavallika/RangavallikaHeroCard.tsx';
import { FoundationLogo } from '../components/ui/index.ts';

const HIGHLIGHT_ICONS: Record<RangavallikaHighlight['iconKey'], LucideIcon> = {
  theme: CalendarDays,
  activity: Palette,
  participation: Users,
  recognition: Trophy,
  certificate: Award,
};

const HIGHLIGHT_STYLES: Record<
  RangavallikaHighlight['iconKey'],
  { cardBg: string; cardBorder: string; iconBg: string; iconColor: string }
> = {
  theme: {
    cardBg: 'bg-[#F2FBF7]',
    cardBorder: 'border-[#B7DFD1]',
    iconBg: 'bg-[#D1EDE1]',
    iconColor: 'text-[#00695C]',
  },
  activity: {
    cardBg: 'bg-[#FFF0F7]',
    cardBorder: 'border-[#FAD0D0]',
    iconBg: 'bg-[#FFE8E8]',
    iconColor: 'text-[#E04F4F]',
  },
  participation: {
    cardBg: 'bg-[#EEF6FF]',
    cardBorder: 'border-[#C8E0FF]',
    iconBg: 'bg-[#DCEBFF]',
    iconColor: 'text-[#2563EB]',
  },
  recognition: {
    cardBg: 'bg-[#FFF6EB]',
    cardBorder: 'border-[#F8DAB5]',
    iconBg: 'bg-[#FFE8CC]',
    iconColor: 'text-[#D97706]',
  },
  certificate: {
    cardBg: 'bg-[#ECFBF3]',
    cardBorder: 'border-[#BDECCF]',
    iconBg: 'bg-[#D7F5E5]',
    iconColor: 'text-[#16A34A]',
  },
};

const BENEFIT_ICONS: readonly {
  Icon: LucideIcon;
  bg: string;
  color: string;
}[] = [
  { Icon: Lightbulb, bg: 'bg-[#FFF3DC]', color: 'text-[#D97706]' },
  { Icon: Flower2, bg: 'bg-[#FFF3E8]', color: 'text-[#E04F4F]' },
  { Icon: Users, bg: 'bg-[#E8F9F1]', color: 'text-[#00695C]' },
  { Icon: Trophy, bg: 'bg-[#FFE8EC]', color: 'text-[#D94343]' },
  { Icon: Award, bg: 'bg-[#E8F9F1]', color: 'text-[#00796B]' },
];

export interface RangavallikaDetailScreenProps {
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

/**
 * Complete Stage-6 Rangavallika Cultural Event Detail Screen (/programs/rangavallika).
 * Opens verified registration and event website URLs inside the embedded browser
 * without redirecting users to an external browser app.
 */
export const RangavallikaDetailScreen: React.FC<
  RangavallikaDetailScreenProps
> = ({ onOpenInAppBrowser }) => {
  const [isOpeningRegistration, setIsOpeningRegistration] = useState(false);
  const cooldownRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cooldownRef.current !== null) {
        window.clearTimeout(cooldownRef.current);
      }
    };
  }, []);

  const handleRegisterClick = () => {
    if (isOpeningRegistration) {
      return;
    }

    setIsOpeningRegistration(true);
    onOpenInAppBrowser({
      url: RANGAVALLIKA_CONTENT.registrationUrl,
      title: 'Rangavallika Registration',
      programId: 'rangavallika',
    });
    cooldownRef.current = window.setTimeout(() => {
      setIsOpeningRegistration(false);
    }, 900);
  };

  const handleWebsiteClick = () => {
    onOpenInAppBrowser({
      url: RANGAVALLIKA_CONTENT.websiteUrl,
      title: 'Rangavallika Event Website',
      programId: 'rangavallika',
    });
  };

  return (
    <div className="space-y-5 pb-2 animate-screen-enter">
      {/* 1. Rangavallika Hero Card */}
      <RangavallikaHeroCard />

      {/* 2. Event Highlights (5 Colourful Pastel Cards) */}
      <section aria-label="Event highlights" className="space-y-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-2xl bg-[#FFF3DC] text-[#D97706] flex items-center justify-center shrink-0 mt-0.5 shadow-xs"
          >
            <Trophy className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[17.5px] font-extrabold text-[#172B27] leading-tight">
              Event Highlights
            </h2>
            <p className="text-[12px] text-[#667873] mt-0.5">
              Key details of the Rangavallika cultural festival
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {RANGAVALLIKA_HIGHLIGHTS.map((item) => {
            const Icon = HIGHLIGHT_ICONS[item.iconKey];
            const style = HIGHLIGHT_STYLES[item.iconKey];

            return (
              <div
                key={item.id}
                className={`gtst-card-enter rounded-[20px] border p-3.5 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.16)] flex items-center gap-3 ${
                  style.cardBg
                } ${style.cardBorder} ${item.fullWidth ? 'col-span-2' : ''}`}
              >
                <span
                  className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center ${style.iconBg} ${style.iconColor}`}
                  aria-hidden="true"
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#5A726C] leading-tight">
                    {item.label}
                  </p>
                  <p className="font-display text-[13.5px] sm:text-[14.5px] font-extrabold text-[#172B27] mt-0.5 leading-snug">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Event Status & Schedule Note (No Invented Dates or Venues) */}
      <section aria-label="Event status and schedule">
        <div className="gtst-card-enter rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_12px_28px_-16px_rgba(0,105,92,0.16)] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span
              className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <CalendarDays className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-display text-[14.5px] font-extrabold text-[#172B27]">
                  Event Status
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3E8] border border-[#FAD0D0] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#F47B20] shrink-0">
                  <Bell className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{RANGAVALLIKA_CONTENT.statusLabel}</span>
                </span>
              </div>
              <p className="text-[12px] sm:text-[12.5px] leading-relaxed text-[#5A726C]">
                Verified event dates, venue details, and registration schedule updates are
                published on the official Rangavallika event website when announced.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. About Rangavallika */}
      <section aria-label="About Rangavallika">
        <div className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.18)] flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-7 w-7 rounded-full bg-[#00695C] text-white flex items-center justify-center shrink-0"
              >
                <Info className="h-4 w-4" strokeWidth={2.3} />
              </span>
              <h2 className="font-display text-[16.5px] font-extrabold text-[#172B27]">
                {RANGAVALLIKA_CONTENT.aboutHeading}
              </h2>
            </div>
            <p className="text-[12.5px] sm:text-[13px] leading-relaxed text-[#223C36]">
              {RANGAVALLIKA_CONTENT.aboutBody}
            </p>
          </div>

          <RangavallikaAboutKalashIllustration className="w-[82px] h-[72px] sm:w-[98px] sm:h-[84px] shrink-0" />
        </div>
      </section>

      {/* 5. Why Participate? */}
      <section aria-label="Why participate in Rangavallika" className="space-y-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
          >
            <Star className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[17.5px] font-extrabold text-[#172B27] leading-tight">
              Why Participate?
            </h2>
            <p className="text-[12px] text-[#667873] mt-0.5">
              Discover the benefits of joining this cultural event
            </p>
          </div>
        </div>

        <div className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.18)] flex flex-col sm:flex-row sm:items-end gap-3">
          <ul className="min-w-0 flex-1 divide-y divide-[#E8F9F1]">
            {RANGAVALLIKA_BENEFITS.map((benefit, index) => {
              const cfg = BENEFIT_ICONS[index % BENEFIT_ICONS.length];
              const Icon = cfg.Icon;
              return (
                <li
                  key={benefit}
                  className="py-2.5 first:pt-0.5 last:pb-0.5 flex items-start gap-3"
                >
                  <span
                    className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${cfg.bg} ${cfg.color}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                  <span className="text-[12.5px] sm:text-[13px] leading-relaxed font-semibold text-[#172B27]">
                    {benefit}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="flex justify-center sm:justify-end shrink-0">
            <RangavallikaWomanDrawingIllustration className="w-[118px] h-[132px] sm:w-[126px] sm:h-[142px]" />
          </div>
        </div>
      </section>

      {/* 6. Prominent Purple-Pink Gradient Registration Banner */}
      <section
        aria-label="Rangavallika registration"
        className="gtst-card-enter relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#004D40] via-[#00796B] to-[#239A8A] text-white p-5 ring-1 ring-inset ring-white/25 shadow-[0_18px_40px_-16px_rgba(0,105,92,0.55)]"
      >
        <div
          className="pointer-events-none absolute -top-12 -right-10 h-40 w-40 rounded-full bg-[#FF71C8]/25 blur-2xl"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 rounded-[21px] border border-[#FDE047]/22"
        />
        <div className="pointer-events-none absolute right-2 top-3">
          <RangavallikaCtaHeritageArchIllustration className="w-[116px] h-[106px]" />
        </div>

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[#004D40] font-display text-[10px] sm:text-[10.5px] font-extrabold tracking-[0.05em] leading-none">
            <Flower2 className="h-3.5 w-3.5 text-[#F47B20]" aria-hidden="true" />
            <span>{RANGAVALLIKA_CONTENT.categoryLabel}</span>
          </span>

          <h2 className="font-display text-[20px] sm:text-[22px] font-extrabold leading-snug text-white mt-3 drop-shadow-[0_2px_8px_rgba(0,77,64,0.3)]">
            {RANGAVALLIKA_CONTENT.ctaHeading}
          </h2>
          <p className="text-[13px] leading-relaxed text-[#E8F9F1] mt-1 max-w-[280px]">
            {RANGAVALLIKA_CONTENT.ctaDescription}
          </p>

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={handleRegisterClick}
              disabled={isOpeningRegistration}
              className={`w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-full font-display text-[14px] font-extrabold text-white bg-gradient-to-r from-[#FF63B8] via-[#F47B20] to-[#F47B20] shadow-[0_12px_24px_-8px_rgba(255,107,107,0.62)] ring-1 ring-inset ring-white/30 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isOpeningRegistration
                  ? 'opacity-75 pointer-events-none'
                  : 'hover:brightness-105 active:scale-[0.98]'
              }`}
            >
              {isOpeningRegistration ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Opening Registration...</span>
                </>
              ) : (
                <>
                  <span>Register Now</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWebsiteClick}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-white text-[#004D40] font-display text-[13.5px] font-extrabold shadow-[0_8px_20px_-10px_rgba(0,77,64,0.38)] transition-all hover:bg-[#F2FBF7] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>View Event Website</span>
              <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. Organised By Card — Preserving Official Foundation Logo */}
      <section
        aria-label="Event organizer"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_12px_28px_-16px_rgba(0,105,92,0.16)]"
      >
        <p className="text-[10.5px] font-extrabold uppercase tracking-[0.07em] text-[#667873]">
          Organised By
        </p>
        <div className="mt-2.5 flex items-center gap-3.5">
          <FoundationLogo size="md" shape="circle" />
          <div className="min-w-0 border-l border-[#E8F9F1] pl-3.5">
            <p className="font-display text-[14.5px] font-extrabold text-[#172B27] leading-snug">
              {FOUNDATION_IDENTITY.organizationName}
            </p>
            <p className="text-[12px] font-semibold text-[#172B27] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.legalIdentity}
            </p>
            <p className="text-[11.5px] text-[#5A726C] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.commitmentLine}
            </p>
            <p className="text-[12px] italic font-bold text-[#00695C] mt-1">
              “{FOUNDATION_IDENTITY.tagline}”
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
