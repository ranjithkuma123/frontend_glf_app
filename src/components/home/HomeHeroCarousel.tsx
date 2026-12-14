import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  PlayCircle,
  Target,
  type LucideIcon,
} from 'lucide-react';
import type { TabId } from '../../types/foundation.ts';
import { FoundationLogo } from '../ui/index.ts';
import { HeroSlideIllustration } from './HeroCarouselIllustrations.tsx';
import {
  AUTO_SLIDE_INTERVAL_MS,
  HOME_HERO_CAROUSEL_SLIDES,
  HOME_HERO_IDENTITY_BADGE,
  HOME_HERO_ORG_NAME,
  HOME_HERO_TAGLINE,
  MANUAL_PAUSE_DURATION_MS,
  clampSlideIndex,
  getNextSlideIndex,
  getPrevSlideIndex,
  resolveSwipeDirection,
  shouldAutoAdvance,
  type HomeHeroSlideKey,
} from './heroCarouselLogic.ts';

export interface HomeHeroCarouselProps {
  onNavigate: (tab: TabId) => void;
}

const HERO_BUILDING_TEXTURE = '/assets/home/hero-building.webp';

const SLIDE_ICONS: Record<Exclude<HomeHeroSlideKey, 'overview'>, LucideIcon> = {
  mission: Target,
  vision: Eye,
  focus: Layers,
};

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getInitialDocumentVisible(): boolean {
  if (typeof document === 'undefined') return true;
  return document.visibilityState !== 'hidden';
}

/**
 * Full-width, complete-card horizontal 3-slide hero carousel for the Home screen
 * (Our Mission, Our Vision, Our Core Focus Areas).
 *
 * Every slide is a self-contained hero banner with its own background, 2D vector
 * illustration, heading, description, decorative gold wave, and navigation CTAs.
 * The entire hero card moves horizontally as one unit while the header, Quick
 * Access cards, and bottom navigation remain completely fixed.
 */
export const HomeHeroCarousel: React.FC<HomeHeroCarouselProps> = ({
  onNavigate,
}) => {
  const uid = useId().replace(/:/g, '');
  const totalSlides = HOME_HERO_CAROUSEL_SLIDES.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPointerHovering, setIsPointerHovering] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isManualPauseActive, setIsManualPauseActive] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(
    getInitialDocumentVisible,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    getInitialReducedMotion,
  );

  const manualPauseTimerRef = useRef<number | null>(null);
  const pointerStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    isHorizontalLock: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    isHorizontalLock: false,
  });

  const scheduleManualPauseCooldown = useCallback(() => {
    setIsManualPauseActive(true);
    if (manualPauseTimerRef.current !== null) {
      window.clearTimeout(manualPauseTimerRef.current);
    }
    manualPauseTimerRef.current = window.setTimeout(() => {
      setIsManualPauseActive(false);
      manualPauseTimerRef.current = null;
    }, MANUAL_PAUSE_DURATION_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (manualPauseTimerRef.current !== null) {
        window.clearTimeout(manualPauseTimerRef.current);
      }
    };
  }, []);

  // Track reduced-motion accessibility preference dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Stop auto-sliding when the app/tab goes to the background
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsDocumentVisible(document.visibilityState !== 'hidden');
    };
    const handleWindowBlur = () => setIsDocumentVisible(false);
    const handleWindowFocus = () => {
      setIsDocumentVisible(document.visibilityState !== 'hidden');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, []);

  const isPausedByUser =
    isDragging || isPointerHovering || isFocusWithin || isManualPauseActive;

  const canAutoAdvance = shouldAutoAdvance({
    isPausedByUser,
    isDocumentVisible,
    prefersReducedMotion,
    totalSlides,
  });

  useEffect(() => {
    if (!canAutoAdvance) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => getNextSlideIndex(prev, totalSlides));
    }, AUTO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [canAutoAdvance, totalSlides]);

  const goToSlide = useCallback(
    (index: number) => {
      setActiveIndex(clampSlideIndex(index, totalSlides));
      scheduleManualPauseCooldown();
    },
    [scheduleManualPauseCooldown, totalSlides],
  );

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => getNextSlideIndex(prev, totalSlides));
    scheduleManualPauseCooldown();
  }, [scheduleManualPauseCooldown, totalSlides]);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => getPrevSlideIndex(prev, totalSlides));
    scheduleManualPauseCooldown();
  }, [scheduleManualPauseCooldown, totalSlides]);

  // Mobile swipe & desktop pointer drag handlers (ignore taps on buttons/links)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    pointerStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      isHorizontalLock: false,
    };
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (state.pointerId !== e.pointerId) return;

    const deltaX = e.clientX - state.startX;
    const deltaY = e.clientY - state.startY;

    if (!state.isHorizontalLock) {
      if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15) {
        state.isHorizontalLock = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if synthetic pointer cannot be captured
        }
      } else if (Math.abs(deltaY) > 14) {
        // Yield smoothly to vertical page scrolling
        state.pointerId = null;
        setIsDragging(false);
        setDragOffsetPx(0);
        return;
      } else {
        return;
      }
    }

    // Gentle resistance when pulling past first/last edge
    const atEdge =
      (activeIndex === 0 && deltaX > 0) ||
      (activeIndex === totalSlides - 1 && deltaX < 0);
    const dampedDelta = atEdge ? deltaX * 0.35 : deltaX;
    setDragOffsetPx(Math.max(-140, Math.min(140, dampedDelta)));
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (state.pointerId !== e.pointerId) return;

    const deltaX = e.clientX - state.startX;
    const deltaY = e.clientY - state.startY;

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    pointerStateRef.current = {
      pointerId: null,
      startX: 0,
      startY: 0,
      isHorizontalLock: false,
    };
    setIsDragging(false);
    setDragOffsetPx(0);

    const swipeDir = resolveSwipeDirection(deltaX, deltaY);
    if (swipeDir === 'next') {
      goToNext();
    } else if (swipeDir === 'prev') {
      goToPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    }
  };

  const activeSlide = HOME_HERO_CAROUSEL_SLIDES[activeIndex];

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Foundation introduction: Our Mission, Our Vision, and Our Core Focus Areas"
      data-testid="home-hero-carousel"
      data-active-slide={activeSlide.key}
      onMouseEnter={() => setIsPointerHovering(true)}
      onMouseLeave={() => setIsPointerHovering(false)}
      onFocusCapture={() => setIsFocusWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusWithin(false);
        }
      }}
      onKeyDown={handleKeyDown}
      className="space-y-3"
    >
      {/* Full-Width Clipped Viewport (Prevents Any Horizontal Page Overflow) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        className="overflow-hidden rounded-[28px] shadow-[0_22px_48px_-14px_rgba(0,77,64,0.46)] touch-pan-y select-none"
      >
        {/* Sliding Track: Moves the ENTIRE Hero Banner as One Complete Unit */}
        <div
          data-testid="home-hero-carousel-track"
          style={{
            transform: `translate3d(calc(-${activeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
          }}
          className={`flex items-stretch will-change-transform ${
            isDragging || prefersReducedMotion
              ? 'transition-none'
              : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
          }`}
        >
          {HOME_HERO_CAROUSEL_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            const SlideHeadingIcon =
              slide.key === 'overview' ? null : SLIDE_ICONS[slide.key];
            const waveMintId = `hero-wave-mint-${slide.key}-${uid}`;
            const waveAmberId = `hero-wave-amber-${slide.key}-${uid}`;

            return (
              <article
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${totalSlides}: ${slide.heading}`}
                aria-hidden={!isActive}
                data-testid={`hero-slide-${slide.key}`}
                className={`relative w-full shrink-0 overflow-hidden rounded-[28px] ${slide.backgroundClass} px-4 pt-4 pb-6 sm:px-6 sm:pt-5 sm:pb-7 text-white ring-1 ring-inset ring-white/20 flex flex-col justify-between`}
              >
                {/* Layer 1: Faint Classical Architectural Backdrop */}
                <img
                  src={HERO_BUILDING_TEXTURE}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  className="pointer-events-none select-none absolute inset-0 z-[1] h-full w-full object-cover object-right opacity-[0.22] mix-blend-luminosity [mask-image:linear-gradient(90deg,transparent_12%,rgba(0,0,0,0.45)_54%,rgba(0,0,0,0.92)_100%)]"
                />

                {/* Layer 2: Per-Slide Teal & Warm Golden Ambient Lighting */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2]"
                  style={{ background: slide.ambientBackground }}
                />

                {/* Layer 3: Signature Golden Yellow -> Amber -> Coral Curved Bottom Accent */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 460 88"
                  preserveAspectRatio="none"
                  className="pointer-events-none select-none absolute inset-x-0 bottom-0 z-[3] h-[52px] sm:h-[58px] w-full"
                >
                  <defs>
                    <linearGradient id={waveMintId} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FFC107" stopOpacity="0.9" />
                      <stop offset="52%" stopColor="#FFD54F" stopOpacity="0.62" />
                      <stop offset="100%" stopColor="#10A37F" stopOpacity="0.48" />
                    </linearGradient>
                    <linearGradient id={waveAmberId} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FFC107" stopOpacity="0.98" />
                      <stop offset="62%" stopColor="#FFB300" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#FF6B6B" stopOpacity="0.72" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 64 C 95 44, 190 80, 292 56 C 368 40, 418 56, 460 48 L 460 88 L 0 88 Z"
                    fill={`url(#${waveMintId})`}
                  />
                  <path
                    d="M0 74 C 110 56, 224 84, 346 66 C 398 58, 434 66, 460 60 L 460 88 L 0 88 Z"
                    fill={`url(#${waveAmberId})`}
                  />
                  <path
                    d="M0 64 C 95 44, 190 80, 292 56 C 368 40, 418 56, 460 48"
                    stroke="#FFFFFF"
                    strokeOpacity="0.34"
                    strokeWidth="1.4"
                    fill="none"
                  />
                </svg>

                {/* Foreground Slide Content */}
                <div className="relative z-10 flex flex-1 flex-col justify-between gap-3.5">
                  {/* Top Row: Official Blue Foundation Logo + Identity Badge + Organization Name */}
                  <div className="flex items-start gap-3">
                    <FoundationLogo
                      size="md"
                      shape="circle"
                      className="h-12 w-12 sm:h-14 sm:w-14 border-white/75 shadow-[0_10px_24px_-10px_rgba(0,45,38,0.52)]"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-xl bg-white/14 border border-white/25 backdrop-blur-xs text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.01em] text-[#E8F5F1] leading-snug">
                        {HOME_HERO_IDENTITY_BADGE}
                      </span>
                      <p className="font-display text-[15px] sm:text-[18px] font-extrabold leading-[1.2] tracking-[-0.015em] text-white mt-1 drop-shadow-[0_2px_8px_rgba(0,45,38,0.3)]">
                        {HOME_HERO_ORG_NAME}
                      </p>
                      <p className="text-[10.5px] sm:text-[11.5px] font-semibold text-[#FFE082] leading-tight mt-0.5">
                        {HOME_HERO_TAGLINE}
                      </p>
                    </div>
                  </div>

                  {/* Middle Row: Prominent Slide Heading + Short Description (Left) & 2D Illustration (Right) */}
                  <div className="flex items-center justify-between gap-2.5 sm:gap-4 pt-2.5 border-t border-white/16">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {SlideHeadingIcon ? (
                          <span
                            aria-hidden="true"
                            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC107]/16 border border-[#FFC107]/40 text-[#FFC107] shadow-[0_6px_14px_-6px_rgba(0,45,38,0.45)]"
                          >
                            <SlideHeadingIcon
                              className="h-[18px] w-[18px] sm:h-5 sm:w-5"
                              strokeWidth={2.3}
                            />
                          </span>
                        ) : null}
                        <h2
                          className={`font-display font-extrabold leading-[1.15] tracking-[-0.02em] drop-shadow-[0_2px_8px_rgba(0,45,38,0.3)] ${
                            slide.key === 'overview'
                              ? 'text-[17px] sm:text-[21px] text-[#FFD54F]'
                              : 'text-[19px] sm:text-[23px] text-white'
                          }`}
                        >
                          {slide.heading}
                        </h2>
                      </div>

                      <p className="mt-2 text-[12px] sm:text-[13px] leading-[1.52] text-[#E8F5F1]">
                        {slide.description}
                      </p>
                    </div>

                    {/* Right-Side Cohesive 2D Vector Illustration */}
                    <div
                      aria-label={slide.illustrationAlt}
                      role="img"
                      className="w-[104px] min-[390px]:w-[118px] sm:w-[156px] shrink-0 self-center drop-shadow-[0_14px_22px_rgba(0,45,38,0.45)]"
                    >
                      <HeroSlideIllustration
                        slideKey={slide.key === 'overview' ? 'mission' : slide.key}
                        className="w-full h-auto"
                      />
                    </div>
                  </div>

                  {/* Bottom Row: Consistent Navigation Action Buttons on Every Slide */}
                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 pt-0.5">
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => onNavigate('programs')}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-5 py-2 rounded-full bg-[#FFC107] text-[#173C38] font-display text-[12.5px] sm:text-[13.5px] font-extrabold whitespace-nowrap shadow-[0_12px_24px_-10px_rgba(0,45,38,0.52)] transition-all duration-150 hover:bg-[#FFD54F] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>Explore Programs</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => onNavigate('impact')}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-5 py-2 rounded-full bg-white/15 text-white border border-white/45 backdrop-blur-xs font-display text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap transition-all duration-150 hover:bg-white/24 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <PlayCircle
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
                        strokeWidth={2.1}
                        aria-hidden="true"
                      />
                      <span>Our Impact</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Compact, Tactile Carousel Navigation Controls (Arrows + 3 Golden-Highlight Dots) */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={goToPrev}
          aria-label="Previous hero slide"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#D4E7DF] text-[#00695C] shadow-[0_6px_14px_-8px_rgba(0,77,64,0.3)] transition-all duration-150 hover:bg-[#E8F5F1] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2.4} aria-hidden="true" />
        </button>

        <div
          role="tablist"
          aria-label="Choose hero slide"
          className="flex items-center gap-2"
        >
          {HOME_HERO_CAROUSEL_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to slide ${index + 1}: ${slide.heading}`}
                onClick={() => goToSlide(index)}
                className="inline-flex h-7 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] rounded-full"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-7 bg-[#FFC107] shadow-[0_0_0_2px_rgba(0,105,92,0.16)]'
                      : 'w-2.5 bg-[#B7DFD1] hover:bg-[#008577]/70'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={goToNext}
          aria-label="Next hero slide"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#D4E7DF] text-[#00695C] shadow-[0_6px_14px_-8px_rgba(0,77,64,0.3)] transition-all duration-150 hover:bg-[#E8F5F1] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};
