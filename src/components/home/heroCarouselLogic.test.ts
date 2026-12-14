import { describe, expect, it } from 'vitest';
import {
  AUTO_SLIDE_INTERVAL_MS,
  HOME_HERO_CAROUSEL_SLIDES,
  HOME_HERO_IDENTITY_BADGE,
  HOME_HERO_ORG_NAME,
  HOME_HERO_TAGLINE,
  clampSlideIndex,
  getNextSlideIndex,
  getPrevSlideIndex,
  resolveSwipeDirection,
  shouldAutoAdvance,
} from './heroCarouselLogic.ts';

describe('Home Hero Carousel Logic', () => {
  it('defines 4 complete hero slides with required headings and copy', () => {
    expect(HOME_HERO_CAROUSEL_SLIDES).toHaveLength(4);
    expect(HOME_HERO_CAROUSEL_SLIDES.map((s) => s.heading)).toEqual([
      '“Honoring Excellence, Inspiring Future.”',
      'Our Mission',
      'Our Vision',
      'Our Core Focus Areas',
    ]);
    expect(HOME_HERO_IDENTITY_BADGE).toBe(
      'A Section 8 Company & Non-Profitable Organization - ISO Certified',
    );
    expect(HOME_HERO_ORG_NAME).toBe('Give Laurels Foundation of India');
    expect(HOME_HERO_TAGLINE).toBe('Honoring Excellence. Inspiring Future.');
    expect(AUTO_SLIDE_INTERVAL_MS).toBeGreaterThanOrEqual(3000);
    expect(AUTO_SLIDE_INTERVAL_MS).toBeLessThanOrEqual(4500);
  });

  it('wraps slide indices cleanly forward and backward', () => {
    expect(getNextSlideIndex(0, 3)).toBe(1);
    expect(getNextSlideIndex(1, 3)).toBe(2);
    expect(getNextSlideIndex(2, 3)).toBe(0);

    expect(getPrevSlideIndex(0, 3)).toBe(2);
    expect(getPrevSlideIndex(2, 3)).toBe(1);
    expect(getPrevSlideIndex(1, 3)).toBe(0);

    expect(clampSlideIndex(-1, 3)).toBe(2);
    expect(clampSlideIndex(4, 3)).toBe(1);
    expect(clampSlideIndex(Number.NaN, 3)).toBe(0);
  });

  it('resolves horizontal swipe gestures without hijacking vertical scrolls', () => {
    expect(resolveSwipeDirection(-60, 8)).toBe('next');
    expect(resolveSwipeDirection(64, -10)).toBe('prev');
    expect(resolveSwipeDirection(-20, 4)).toBeNull();
    expect(resolveSwipeDirection(-50, 90)).toBeNull();
  });

  it('pauses auto-advance on user interaction, background state, or reduced motion', () => {
    expect(
      shouldAutoAdvance({
        isPausedByUser: false,
        isDocumentVisible: true,
        prefersReducedMotion: false,
        totalSlides: 3,
      }),
    ).toBe(true);
    expect(
      shouldAutoAdvance({
        isPausedByUser: true,
        isDocumentVisible: true,
        prefersReducedMotion: false,
        totalSlides: 3,
      }),
    ).toBe(false);
    expect(
      shouldAutoAdvance({
        isPausedByUser: false,
        isDocumentVisible: false,
        prefersReducedMotion: false,
        totalSlides: 3,
      }),
    ).toBe(false);
    expect(
      shouldAutoAdvance({
        isPausedByUser: false,
        isDocumentVisible: true,
        prefersReducedMotion: true,
        totalSlides: 3,
      }),
    ).toBe(false);
  });
});
