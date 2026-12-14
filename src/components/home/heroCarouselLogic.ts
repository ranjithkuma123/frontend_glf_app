import { FOUNDATION_IDENTITY } from '../../data/foundation.ts';

export type HomeHeroSlideKey = 'overview' | 'mission' | 'vision' | 'focus';

export interface HomeHeroCarouselSlide {
  readonly id: string;
  readonly key: HomeHeroSlideKey;
  readonly heading: string;
  readonly description: string;
  readonly illustrationAlt: string;
  readonly backgroundClass: string;
  readonly ambientBackground: string;
  readonly suppliedAssetUrls: readonly string[];
}

export const AUTO_SLIDE_INTERVAL_MS = 3500;
export const MANUAL_PAUSE_DURATION_MS = 9000;
export const SWIPE_THRESHOLD_PX = 44;

export const HOME_HERO_IDENTITY_BADGE = FOUNDATION_IDENTITY.legalIdentity;
export const HOME_HERO_ORG_NAME = FOUNDATION_IDENTITY.organizationName;
export const HOME_HERO_TAGLINE = 'Honoring Excellence. Inspiring Future.';

export const HOME_HERO_CAROUSEL_SLIDES: readonly HomeHeroCarouselSlide[] = [
  {
    id: 'hero-overview',
    key: 'overview',
    heading: '“Honoring Excellence, Inspiring Future.”',
    description:
      'Committed to Education, Skill Development, Youth Empowerment and Community Welfare.',
    illustrationAlt:
      'Graduation cap resting on stacked education books with green laurel leaves',
    backgroundClass:
      'bg-[linear-gradient(132deg,#004D40_0%,#00695C_45%,#008577_80%,#10A37F_100%)]',
    ambientBackground:
      'radial-gradient(58% 72% at 94% 14%, rgba(16,163,127,0.45) 0%, rgba(0,133,119,0.18) 46%, rgba(0,105,92,0) 76%), radial-gradient(54% 52% at 14% 96%, rgba(255,193,7,0.28) 0%, rgba(255,107,107,0.1) 44%, rgba(0,77,64,0) 76%)',
    suppliedAssetUrls: [
      'https://www.givelaurelsfoundation.com/mv_books.png',
    ],
  },
  {
    id: 'hero-our-mission',
    key: 'mission',
    heading: 'Our Mission',
    description:
      'To identify, develop and empower student potential through skill development, academic excellence and equal opportunities.',
    illustrationAlt:
      'Graduation cap resting on stacked education books with green laurel leaves',
    backgroundClass:
      'bg-[linear-gradient(132deg,#004D40_0%,#00695C_45%,#008577_80%,#10A37F_100%)]',
    ambientBackground:
      'radial-gradient(58% 72% at 94% 14%, rgba(16,163,127,0.45) 0%, rgba(0,133,119,0.18) 46%, rgba(0,105,92,0) 76%), radial-gradient(54% 52% at 14% 96%, rgba(255,193,7,0.28) 0%, rgba(255,107,107,0.1) 44%, rgba(0,77,64,0) 76%)',
    suppliedAssetUrls: [
      'https://www.givelaurelsfoundation.com/mv_books.png',
      'https://www.givelaurelsfoundation.com/mv_05.png',
      'https://www.givelaurelsfoundation.com/mv_06.png',
      'https://www.givelaurelsfoundation.com/mv_07.png',
      'https://www.givelaurelsfoundation.com/mv_08.png',
      'https://www.givelaurelsfoundation.com/mv_09.png',
    ],
  },
  {
    id: 'hero-our-vision',
    key: 'vision',
    heading: 'Our Vision',
    description:
      'To create a future with quality education, equal opportunities and holistic growth for every individual.',
    illustrationAlt:
      'Snow-capped mountain summit with red flag and warm golden sunrise',
    backgroundClass:
      'bg-[linear-gradient(132deg,#004D40_0%,#006357_42%,#008577_78%,#0E9679_100%)]',
    ambientBackground:
      'radial-gradient(56% 74% at 88% 18%, rgba(255,193,7,0.24) 0%, rgba(16,163,127,0.22) 45%, rgba(0,105,92,0) 76%), radial-gradient(56% 52% at 12% 96%, rgba(255,193,7,0.26) 0%, rgba(0,133,119,0.12) 48%, rgba(0,77,64,0) 78%)',
    suppliedAssetUrls: [
      'https://www.givelaurelsfoundation.com/mv_mountain.png',
      'https://www.givelaurelsfoundation.com/mv_10.png',
      'https://www.givelaurelsfoundation.com/mv_11.png',
      'https://www.givelaurelsfoundation.com/mv_12.png',
      'https://www.givelaurelsfoundation.com/mv_13.png',
      'https://www.givelaurelsfoundation.com/mv_14.png',
    ],
  },
  {
    id: 'hero-core-focus-areas',
    key: 'focus',
    heading: 'Our Core Focus Areas',
    description:
      'Scholarships, Awards, Skill Development, Women Empowerment, Community Welfare and CSR for a greater social impact.',
    illustrationAlt:
      'Achievement target with golden arrow above community figures',
    backgroundClass:
      'bg-[linear-gradient(132deg,#00493D_0%,#00695C_44%,#007E71_78%,#10A37F_100%)]',
    ambientBackground:
      'radial-gradient(58% 72% at 92% 16%, rgba(16,163,127,0.42) 0%, rgba(255,193,7,0.16) 48%, rgba(0,105,92,0) 78%), radial-gradient(56% 52% at 16% 96%, rgba(255,193,7,0.28) 0%, rgba(255,107,107,0.12) 46%, rgba(0,77,64,0) 76%)',
    suppliedAssetUrls: [
      'https://www.givelaurelsfoundation.com/FOCUS_SCHOLARSHIPS.png',
      'https://www.givelaurelsfoundation.com/FOCUS_AWARDS.png',
      'https://www.givelaurelsfoundation.com/FOCUS_CAREER.png',
      'https://www.givelaurelsfoundation.com/FOCUS_WOMEN.png',
      'https://www.givelaurelsfoundation.com/FOCUS_COMMUNITY.png',
      'https://www.givelaurelsfoundation.com/FOCUS_CSR.png',
    ],
  },
] as const;

export function clampSlideIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  return ((Math.trunc(index) % total) + total) % total;
}

export function getNextSlideIndex(current: number, total: number): number {
  if (total <= 1) return 0;
  return clampSlideIndex(current + 1, total);
}

export function getPrevSlideIndex(current: number, total: number): number {
  if (total <= 1) return 0;
  return clampSlideIndex(current - 1, total);
}

export function resolveSwipeDirection(
  deltaX: number,
  deltaY: number,
  thresholdPx: number = SWIPE_THRESHOLD_PX,
): 'next' | 'prev' | null {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  // Ignore vertical scrolls or micro-taps
  if (absX < thresholdPx || absX <= absY * 1.15) {
    return null;
  }

  return deltaX < 0 ? 'next' : 'prev';
}

export interface AutoAdvanceCondition {
  isPausedByUser: boolean;
  isDocumentVisible: boolean;
  prefersReducedMotion: boolean;
  totalSlides: number;
}

export function shouldAutoAdvance(condition: AutoAdvanceCondition): boolean {
  return (
    condition.totalSlides > 1 &&
    !condition.isPausedByUser &&
    condition.isDocumentVisible &&
    !condition.prefersReducedMotion
  );
}
