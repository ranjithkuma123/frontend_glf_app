import React, { useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Target,
  Users,
} from 'lucide-react';
import {
  CONTACT_OFFICES,
  CONTACT_PHONES,
  CONTACT_US_COPY,
} from '../data/contact.ts';
import {
  CSR_BENEFITS,
  CSR_FOCUS_AREAS,
  CSR_PARTNERSHIP_STEPS,
  CSR_SCREEN_COPY,
  type CsrAreaOfInterest,
  type CsrFocusIconKey,
} from '../data/csr.ts';
import {
  FOUNDATION_IDENTITY,
  FOUNDATION_PROGRAMS,
} from '../data/foundation.ts';
import type { FoundationProgram, TabId } from '../types/foundation.ts';
import { CsrAdminSubmissionsPanel } from '../components/csr/CsrAdminSubmissionsPanel.tsx';
import { CsrImpactCarousel } from '../components/csr/CsrImpactCarousel.tsx';
import {
  CsrFocusIllustration,
  CsrHandshakeIllustration,
  CsrHeroIllustration,
} from '../components/csr/CsrIllustrations.tsx';
import { CsrSponsorshipRegistrationForm } from '../components/csr/CsrSponsorshipRegistrationForm.tsx';
import { ProgramImage } from '../components/programs/ProgramImage.tsx';
import { FoundationLogo } from '../components/ui/index.ts';

export interface CsrScreenProps {
  onNavigate: (tab: TabId) => void;
  onOpenProgramDetail: (programId: string) => void;
  onOpenEventDetail: (eventId: string) => void;
  isAuthenticated?: boolean;
}

const FOCUS_CARD_EDGE_GRADIENT: Record<CsrFocusIconKey, string> = {
  education: 'from-[#00897B] via-[#00695C] to-transparent',
  skills: 'from-[#3B82F6] via-[#06B6D4] to-transparent',
  women: 'from-[#FF6B6B] via-[#FF8585] to-transparent',
  science: 'from-[#06B6D4] via-[#38BDF8] to-transparent',
  teachers: 'from-[#F59E0B] via-[#FB923C] to-transparent',
  community: 'from-[#FF6B6B] via-[#00897B] to-transparent',
};

const FOCUS_TO_FORM_AREA: Record<CsrFocusIconKey, CsrAreaOfInterest> = {
  education: 'Education & Scholarships',
  skills: 'Skill Development',
  women: 'Women Empowerment',
  science: 'Science & Innovation',
  teachers: 'Teacher Development',
  community: 'Community Welfare',
};

/**
 * Redesigned CSR Sponsorship & Corporate Partnerships Screen (/csr).
 * Implements the full Give Laurels Foundation CSR visual reference backed
 * exclusively by verified programs, contact details, and honest email-inquiry
 * workflows.
 */
export const CsrScreen: React.FC<CsrScreenProps> = ({
  onOpenProgramDetail,
  onOpenEventDetail,
  isAuthenticated = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const [selectedFocusArea, setSelectedFocusArea] =
    useState<CsrAreaOfInterest>('Education & Scholarships');
  const [copiedOfficeId, setCopiedOfficeId] = useState<string | null>(null);

  const focusSectionRef = useRef<HTMLElement | null>(null);
  const initiativesSectionRef = useRef<HTMLElement | null>(null);
  const inquirySectionRef = useRef<HTMLElement | null>(null);

  const gtstProgram = useMemo(
    () => FOUNDATION_PROGRAMS.find((p) => p.id === 'gtst-plus') ?? null,
    [],
  );

  const otherInitiatives = useMemo(
    () => FOUNDATION_PROGRAMS.filter((p) => p.id !== 'gtst-plus'),
    [],
  );

  const scrollToRef = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectFocusArea = (iconKey: CsrFocusIconKey) => {
    setSelectedFocusArea(FOCUS_TO_FORM_AREA[iconKey]);
    scrollToRef(inquirySectionRef);
  };

  const handleViewInitiative = (program: FoundationProgram) => {
    if (program.id === 'rangavallika') {
      onOpenEventDetail('rangavallika');
      return;
    }
    onOpenProgramDetail(program.id);
  };

  const handleCopyAddress = async (officeId: string, address: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(address);
      }
      setCopiedOfficeId(officeId);
      window.setTimeout(() => {
        setCopiedOfficeId((prev) => (prev === officeId ? null : prev));
      }, 2000);
    } catch {
      setCopiedOfficeId(officeId);
    }
  };

  const benefitIcons = [
    {
      Icon: GraduationCap,
      bg: 'bg-[#E8F9F1] text-[#00695C]',
      target: initiativesSectionRef,
    },
    {
      Icon: Users,
      bg: 'bg-[#E6F5F3] text-[#2563EB]',
      target: focusSectionRef,
    },
    {
      Icon: HeartHandshake,
      bg: 'bg-[#FFF0F0] text-[#FF6B6B]',
      target: inquirySectionRef,
    },
  ] as const;

  return (
    <div className="relative space-y-5 sm:space-y-6 animate-screen-enter">
      {/* Subtle Ambient Decorative Background Orbs behind content */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute top-32 -left-24 h-64 w-64 rounded-full bg-[#E8F9F1]/60 blur-3xl" />
        <div className="absolute top-[520px] -right-24 h-64 w-64 rounded-full bg-[#FFF0F0]/45 blur-3xl" />
      </div>

      {/* 1. Premium CSR Hero Banner */}
      <section
        aria-label="Corporate Social Responsibility overview"
        className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#169987] via-[#00695C] to-[#00796B] px-4 py-4 sm:px-5 sm:py-5 shadow-[0_18px_36px_-14px_rgba(0,105,92,0.44)]"
      >
        {/* Atmospheric Glows & Layered Flowing Waves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-8 h-36 w-36 rounded-full bg-[#38BDF8]/30 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-10 h-36 w-44 rounded-full bg-[#FF6B6B]/40 blur-2xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 420 155"
          preserveAspectRatio="none"
          className="pointer-events-none select-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id={`csr-w1-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00897B" stopOpacity="0.16" />
              <stop offset="55%" stopColor="#FF6B6B" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id={`csr-w2-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#00897B" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <path
            d="M0 16 C 102 4, 180 42, 286 20 C 344 8, 386 16, 420 32 L 420 0 L 0 0 Z"
            fill={`url(#csr-w2-${uid})`}
          />
          <path
            d="M0 155 L0 130 C 90 144, 180 108, 274 128 C 334 140, 380 124, 420 104 L 420 155 Z"
            fill={`url(#csr-w1-${uid})`}
          />
        </svg>

        {/* Left Copy Block with Safe Right Space for Artwork */}
        <div className="relative z-10 pr-[116px] min-[390px]:pr-[132px] sm:pr-[176px]">
          <span className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full bg-white/95 text-[#004D40] font-display text-[10.5px] sm:text-[11px] font-extrabold tracking-[0.02em] shadow-[0_6px_14px_-4px_rgba(0,77,64,0.3)]">
            CSR Sponsorship
          </span>

          <h2 className="font-display text-[18px] min-[390px]:text-[19.5px] sm:text-[23px] font-extrabold leading-[1.16] tracking-[-0.025em] text-white mt-2.5 drop-shadow-[0_2px_10px_rgba(0,77,64,0.22)]">
            Corporate Social Responsibility (CSR)
          </h2>

          <p className="text-[11.5px] sm:text-[12.5px] leading-[1.46] text-white/92 mt-1.5 font-medium">
            Partner with us to create lasting social impact through education,
            skills, empowerment and community development.
          </p>
        </div>

        {/* Right Animated 2D/3D Sprouting Plant & Orbiting Icons */}
        <div className="pointer-events-none absolute right-1 sm:right-2.5 top-1/2 -translate-y-1/2 z-10 w-[112px] min-[390px]:w-[128px] sm:w-[168px] h-[90px] min-[390px]:h-[104px] sm:h-[132px] flex items-center justify-center">
          <CsrHeroIllustration className="w-full h-full" />
        </div>
      </section>

      {/* 2. CSR Impact Image Carousel */}
      <CsrImpactCarousel />

      {/* 3. Partnership Call-to-Action Card with Handshake Illustration */}
      <section
        aria-label="Partnership call to action"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_30px_-14px_rgba(0,105,92,0.16)] space-y-4"
      >
        <div className="flex items-start sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span
              aria-hidden="true"
              className="h-9 w-9 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
            >
              <Handshake className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[15.5px] sm:text-[17.5px] font-extrabold text-[#003B31] leading-snug">
                Together, We Can Make a Difference
              </h3>
              <p className="text-[12px] sm:text-[12.5px] leading-[1.45] text-[#49635D] mt-1">
                Build meaningful partnerships that create opportunities, empower
                communities, and inspire future generations.
              </p>
            </div>
          </div>

          <div className="w-[68px] min-[390px]:w-[80px] sm:w-[100px] h-[46px] min-[390px]:h-[52px] sm:h-[64px] shrink-0 flex items-center justify-center mt-1 sm:mt-0">
            <CsrHandshakeIllustration className="w-full h-full" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollToRef(inquirySectionRef)}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00695C] via-[#00796B] to-[#00897B] text-white font-display text-[13.5px] sm:text-[14px] font-bold tracking-[-0.01em] shadow-[0_12px_24px_-8px_rgba(0,105,92,0.56)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <span>Explore Partnership Opportunities</span>
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
        </button>
      </section>

      {/* 4. Why Partner With Us? (3 Commitment Cards) */}
      <section aria-label="Why partner with us" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-0.5">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span
              aria-hidden="true"
              className="mt-1 h-5 w-1.5 rounded-full bg-gradient-to-b from-[#00695C] to-[#00897B] shrink-0"
            />
            <div className="min-w-0">
              <h3 className="font-display text-[17px] sm:text-[18.5px] font-extrabold tracking-[-0.02em] text-[#003B31] leading-tight">
                {CSR_SCREEN_COPY.whyHeading}
              </h3>
              <p className="text-[12px] text-[#526B65] mt-0.5 leading-snug">
                Responsible collaboration grounded in education and community
                growth.
              </p>
            </div>
          </div>

          <span className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#DDEBE5] text-[#004D40] font-display text-[10.5px] sm:text-[11px] font-bold shadow-xs">
            Our Commitment
          </span>
        </div>

        <div className="space-y-2.5">
          {CSR_BENEFITS.map((benefit, index) => {
            const { Icon, bg, target } = benefitIcons[index];
            return (
              <button
                key={benefit.id}
                type="button"
                onClick={() => scrollToRef(target)}
                className="group w-full rounded-[20px] bg-white border border-[#DDEBE5] px-3.5 py-3.5 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.16)] flex items-center justify-between gap-3 text-left transition-all duration-150 hover:border-[#B7DFD1] hover:shadow-[0_14px_28px_-16px_rgba(0,105,92,0.24)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-11 w-11 rounded-full shrink-0 flex items-center justify-center ${bg}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-display text-[14.5px] sm:text-[15px] font-extrabold text-[#003B31] leading-snug">
                      {benefit.title}
                    </h4>
                    <p className="text-[12px] leading-snug text-[#526B65] mt-0.5">
                      {benefit.description}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[#00695C] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2.3}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. CSR Focus Areas (6 Colourful Cards in 2-Column Grid) */}
      <section
        ref={focusSectionRef}
        aria-label="CSR focus areas"
        className="space-y-3 scroll-mt-20"
      >
        <div className="flex items-start gap-2.5 px-0.5">
          <span
            aria-hidden="true"
            className="mt-0.5 h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
          >
            <Target className="h-4 w-4" strokeWidth={2.3} />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[17px] sm:text-[18.5px] font-extrabold tracking-[-0.02em] text-[#003B31] leading-tight">
              CSR Focus Areas
            </h3>
            <p className="text-[12px] text-[#526B65] mt-0.5 leading-snug">
              Core social themes open for collaboration and sponsorship.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 items-stretch">
          {CSR_FOCUS_AREAS.map((area) => {
            const edgeGradient = FOCUS_CARD_EDGE_GRADIENT[area.iconKey];
            const isSelected =
              selectedFocusArea === FOCUS_TO_FORM_AREA[area.iconKey];

            return (
              <button
                key={area.id}
                type="button"
                onClick={() => handleSelectFocusArea(area.iconKey)}
                className={`relative overflow-hidden h-full rounded-[20px] bg-white border p-3 sm:p-3.5 text-left shadow-[0_12px_26px_-16px_rgba(0,105,92,0.16)] flex flex-col transition-all duration-150 hover:border-[#B7DFD1] hover:shadow-[0_16px_30px_-16px_rgba(0,105,92,0.22)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                  isSelected
                    ? 'border-[#00695C]/60 ring-1 ring-[#00695C]/20'
                    : 'border-[#DDEBE5]'
                }`}
              >
                {/* Signature Bottom-Left Colour Accent Rim matching Reference */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r ${edgeGradient}`}
                />

                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5">
                  <CsrFocusIllustration
                    iconKey={area.iconKey}
                    className="h-10 w-10 sm:h-11 sm:w-11 shrink-0"
                  />
                  <h4 className="font-display text-[13px] sm:text-[14px] font-extrabold text-[#003B31] leading-[1.22]">
                    {area.title}
                  </h4>
                </div>

                <p className="text-[11.5px] leading-[1.42] text-[#526B65] mt-2 flex-1">
                  {area.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Initiatives You Can Support (Featured GTST+ + All Real Foundation Programs) */}
      <section
        ref={initiativesSectionRef}
        aria-label="Initiatives you can support"
        className="space-y-3.5 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-0.5">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span
              aria-hidden="true"
              className="mt-0.5 h-7 w-7 rounded-full bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
            >
              <HeartHandshake className="h-4 w-4" strokeWidth={2.3} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[17px] sm:text-[18.5px] font-extrabold tracking-[-0.02em] text-[#003B31] leading-tight">
                {CSR_SCREEN_COPY.initiativesHeading}
              </h3>
              <p className="text-[12px] text-[#526B65] mt-0.5 leading-snug">
                {CSR_SCREEN_COPY.initiativesSubtitle}
              </p>
            </div>
          </div>

          <span className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#DDEBE5] text-[#004D40] font-display text-[10.5px] sm:text-[11px] font-bold shadow-xs">
            Current Opportunities
          </span>
        </div>

        {/* Featured Initiative Card: GTST+ 2026 */}
        {gtstProgram && (
          <article className="overflow-hidden rounded-[22px] sm:rounded-[24px] bg-white border border-[#DDEBE5] p-3.5 sm:p-4 shadow-[0_14px_32px_-14px_rgba(0,105,92,0.18)]">
            <div className="relative aspect-[16/10] w-full rounded-[16px] sm:rounded-[18px] overflow-hidden border border-[#DDEBE5] bg-[#F5FBF8]">
              <ProgramImage
                primarySrc={gtstProgram.imagePath}
                fallbackSrc={gtstProgram.fallbackImagePath}
                alt={gtstProgram.imageAlt}
                iconKey={gtstProgram.iconKey}
                accent={gtstProgram.accent}
              />

              <div className="absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-1.5 flex-wrap pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[#004D40] font-display text-[10px] sm:text-[10.5px] font-extrabold shadow-sm border border-[#E8F9F1]">
                  Scholarship Initiative
                </span>

                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[#004D40] font-display text-[10px] sm:text-[10.5px] font-extrabold shadow-sm border border-[#E8F9F1]">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[#00695C]"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <span>{gtstProgram.statusLabel}</span>
                </span>
              </div>
            </div>

            <div className="mt-3.5">
              <h4 className="font-display text-[17.5px] sm:text-[19px] font-extrabold text-[#003B31] leading-tight">
                {gtstProgram.name}
              </h4>
              {gtstProgram.subtitle && (
                <p className="font-display text-[12.5px] font-bold text-[#00695C] mt-0.5">
                  {gtstProgram.subtitle}
                </p>
              )}
              <p className="text-[12.5px] leading-relaxed text-[#49635D] mt-1.5">
                {gtstProgram.summary}
              </p>
            </div>

            <div className="mt-3.5 pt-3 border-t border-[#FFFDF6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <span className="text-[11.5px] font-bold text-[#526B65]">
                Registration: 15 July 2026 – 10 December 2026
              </span>

              <button
                type="button"
                onClick={() => handleViewInitiative(gtstProgram)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-full bg-gradient-to-r from-[#00695C] to-[#00897B] text-white font-display text-[12.5px] font-bold shadow-[0_8px_18px_-6px_rgba(0,105,92,0.52)] transition-all hover:brightness-105 active:scale-[0.98]"
              >
                <span>View Initiative</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>
          </article>
        )}

        {/* Other Real Foundation Programs & Events */}
        <div className="space-y-2.5">
          {otherInitiatives.map((program) => {
            const isBeautician = program.id === 'beautician-training';
            return (
              <button
                key={program.id}
                type="button"
                onClick={() => handleViewInitiative(program)}
                aria-label={`View initiative ${program.name}`}
                className="group w-full rounded-[20px] bg-white border border-[#DDEBE5] p-3 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)] flex items-center gap-3 text-left cursor-pointer transition-all duration-150 hover:border-[#B7DFD1] hover:shadow-[0_14px_28px_-16px_rgba(0,105,92,0.22)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
              >
                <div className="h-[72px] w-[84px] sm:h-[82px] sm:w-[100px] rounded-[14px] overflow-hidden border border-[#DDEBE5] bg-[#F5FBF8] shrink-0">
                  <ProgramImage
                    primarySrc={program.imagePath}
                    fallbackSrc={program.fallbackImagePath}
                    alt={program.imageAlt}
                    iconKey={program.iconKey}
                    accent={program.accent}
                    className={`transition-transform duration-300 group-hover:scale-[1.04] ${
                      isBeautician ? 'object-top' : ''
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10.5px] font-bold text-[#00695C]">
                      {program.category}
                    </span>
                    <span aria-hidden="true" className="text-[#80CBC4]">
                      ·
                    </span>
                    <span className="text-[10.5px] font-bold text-[#FF6B6B]">
                      {program.statusLabel}
                    </span>
                  </div>
                  <h4 className="font-display text-[13.5px] sm:text-[15px] font-extrabold text-[#003B31] leading-snug mt-0.5 line-clamp-2">
                    {program.name}
                  </h4>
                  <p className="text-[11.5px] text-[#526B65] leading-snug mt-0.5 line-clamp-2">
                    {program.summary}
                  </p>
                </div>

                <span className="h-8 w-8 rounded-full bg-[#F2FBF7] text-[#00695C] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
                  <ChevronRight className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Official CSR Sponsorship Registration Form */}
      <section
        ref={inquirySectionRef}
        id="csr-sponsorship-registration-form"
        aria-label="CSR sponsorship registration form"
        className="scroll-mt-20"
      >
        <CsrSponsorshipRegistrationForm selectedCategory={selectedFocusArea} />
      </section>

      {/* 7. How Partnership Works (4-Step Process) */}
      <section aria-label="How partnership works" className="space-y-3">
        <div className="px-0.5">
          <h3 className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#003B31]">
            {CSR_SCREEN_COPY.processHeading}
          </h3>
          <p className="text-[12px] text-[#526B65] mt-0.5">
            A clear, collaborative four-step partnership process.
          </p>
        </div>

        <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_12px_28px_-16px_rgba(0,105,92,0.14)]">
          <ol className="space-y-3">
            {CSR_PARTNERSHIP_STEPS.map((step, index) => (
              <li
                key={step.stepNumber}
                className={`flex items-start gap-3 ${
                  index > 0 ? 'pt-3 border-t border-[#FFFDF6]' : ''
                }`}
              >
                <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#E8F9F1] to-[#E8F9F1] text-[#004D40] font-display text-[12px] font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                  {step.stepNumber}
                </span>
                <div className="min-w-0 pt-0.5">
                  <h4 className="font-display text-[14px] font-extrabold text-[#003B31] leading-snug">
                    {step.title}
                  </h4>
                  <p className="text-[12px] leading-relaxed text-[#526B65] mt-0.5">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-3.5 pt-3 border-t border-[#FFFDF6] flex items-start gap-2 text-[11.5px] leading-relaxed text-[#526B65]">
            <Info
              className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
            <p>{CSR_SCREEN_COPY.processDisclaimer}</p>
          </div>
        </div>
      </section>

      {/* 8. Administrator-Only CSR Sponsorship Inquiries Panel (hidden unless verified admin) */}
      <CsrAdminSubmissionsPanel isAuthenticated={isAuthenticated} />

      {/* 9. Verified Foundation Contact Information */}
      <section aria-label="Foundation contact information" className="space-y-3">
        <div className="px-0.5">
          <h3 className="font-display text-[17px] sm:text-[18px] font-extrabold text-[#003B31]">
            Direct CSR Contact
          </h3>
          <p className="text-[12px] text-[#526B65] mt-0.5">
            Reach Give Laurels Foundation of India directly via phone, WhatsApp,
            or email.
          </p>
        </div>

        {/* Office Addresses with Copy Actions */}
        <div className="space-y-2.5">
          {CONTACT_OFFICES.map((office) => {
            const isCopied = copiedOfficeId === office.id;
            const isAdmin = office.id === 'administrative-office';
            return (
              <div
                key={office.id}
                className="rounded-[20px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)] space-y-2.5"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      isAdmin
                        ? 'bg-[#E8F9F1] text-[#00695C]'
                        : 'bg-[#E6F5F3] text-[#2563EB]'
                    }`}
                  >
                    {isAdmin ? (
                      <Building2 className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                    ) : (
                      <MapPin className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[14px] font-extrabold text-[#003B31]">
                      {office.heading}
                    </p>
                    <p className="text-[11.5px] leading-relaxed text-[#49635D] mt-1">
                      {office.address}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyAddress(office.id, office.address)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#F2FBF7] border border-[#DDEBE5] text-[#004D40] font-display text-[12px] font-bold hover:bg-[#E8F9F1] active:scale-[0.97]"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={2.4} aria-hidden="true" />
                      <span>Address Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={2.1} aria-hidden="true" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Phone, WhatsApp & Email Card */}
        <div className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_12px_26px_-16px_rgba(0,105,92,0.15)] space-y-3">
          {CONTACT_PHONES.map((phone) => (
            <div
              key={phone.display}
              className="rounded-[14px] bg-[#F5FBF8] border border-[#DDEBE5] px-3 py-2.5 flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-2.5"
            >
              <span className="inline-flex items-center gap-2 font-display text-[13.5px] font-extrabold text-[#003B31] tabular-nums">
                <Phone className="h-4 w-4 text-[#00695C] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <span>{phone.display}</span>
              </span>

              <div className="flex items-center gap-2">
                <a
                  href={phone.telHref}
                  className="flex-1 min-[380px]:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-white border border-[#B7DFD1] text-[#004D40] font-display text-[12px] font-bold hover:bg-[#E8F9F1] active:scale-[0.98]"
                >
                  <Phone className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
                  <span>Call</span>
                </a>
                <a
                  href={CONTACT_US_COPY.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-[380px]:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-white border border-[#A7F3D0] text-[#059669] font-display text-[12px] font-bold hover:bg-[#ECFDF5] active:scale-[0.98]"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          ))}

          <div className="pt-1 flex flex-col sm:flex-row gap-2">
            <a
              href={`mailto:${CONTACT_US_COPY.emailAddress}?subject=CSR%20Sponsorship%20Enquiry`}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-gradient-to-r from-[#00695C] to-[#00897B] text-white font-display text-[12.5px] font-bold shadow-[0_8px_18px_-6px_rgba(0,105,92,0.5)] hover:brightness-105 active:scale-[0.98]"
            >
              <Mail className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span className="truncate">{CONTACT_US_COPY.emailAddress}</span>
            </a>

            <a
              href={CONTACT_US_COPY.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[#E8F9F1] text-[#004D40] font-display text-[12.5px] font-bold hover:bg-[#C5E6D9] active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Organization Identity Footer Card */}
        <div className="rounded-[22px] bg-white border border-[#DDEBE5] p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.14)] flex items-center gap-3.5">
          <FoundationLogo size="md" shape="circle" />
          <div className="min-w-0">
            <p className="font-display text-[14px] font-extrabold text-[#003B31] leading-snug">
              {FOUNDATION_IDENTITY.organizationName}
            </p>
            <p className="text-[11.5px] font-semibold text-[#172B27] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.legalIdentity}
            </p>
            <p className="text-[11px] text-[#667873] mt-0.5 leading-snug">
              {FOUNDATION_IDENTITY.commitmentLine}
            </p>
            <p className="text-[12px] font-bold text-[#00695C] mt-0.5">
              “{FOUNDATION_IDENTITY.tagline}”
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
