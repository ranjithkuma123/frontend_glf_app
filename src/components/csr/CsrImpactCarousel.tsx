import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselSlide {
  id: string;
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
}

const CSR_CAROUSEL_SLIDES: readonly CarouselSlide[] = [
  {
    id: 'education-books',
    src: '/src/assets/images/initiative_talent_programs_1797140500536.jpg',
    alt: 'Students holding educational materials and celebrating learning opportunities',
    caption: 'Education & Student Talent Development',
  },
  {
    id: 'classroom-mentorship',
    src: '/src/assets/images/initiative_teacher_academy_1797140500386.jpg',
    alt: 'Educator mentoring students in a bright classroom environment',
    caption: 'Classroom Learning & Educator Mentorship',
  },
  {
    id: 'women-skills',
    src: '/src/assets/images/hero_women_empowerment_1797140502449.jpg',
    alt: 'Women participating in practical skill development training',
    caption: 'Women Empowerment & Vocational Skills',
    objectPosition: 'object-top',
  },
  {
    id: 'science-innovation',
    src: '/src/assets/images/initiative_scienceware_1797140500149.jpg',
    alt: 'Students building science experiments and innovative project models',
    caption: 'Science, STEM & Student Innovation',
  },
] as const;

/**
 * Full-width rounded CSR focus imagery carousel reusing verified local project
 * photographs with crisp Previous/Next controls and animated pill indicators.
 */
export const CsrImpactCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const touchStartXRef = React.useRef<number | null>(null);

  const slideCount = CSR_CAROUSEL_SLIDES.length;
  const activeSlide = CSR_CAROUSEL_SLIDES[activeIndex] ?? CSR_CAROUSEL_SLIDES[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartXRef.current = null;
    if (startX === null || endX === undefined) return;
    const deltaX = endX - startX;
    if (Math.abs(deltaX) >= 40) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  return (
    <section aria-label="CSR focus photography gallery" className="space-y-2">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden rounded-[22px] sm:rounded-[24px] bg-[#E8F9F1] border border-[#DDEBE5] shadow-[0_14px_30px_-14px_rgba(0,105,92,0.2)] aspect-[16/9] touch-pan-y"
      >
        {!failedIds.has(activeSlide.id) ? (
          <img
            key={activeSlide.id}
            src={activeSlide.src}
            alt={activeSlide.alt}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedIds((prev) => new Set(prev).add(activeSlide.id))
            }
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              activeSlide.objectPosition ?? 'object-center'
            }`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#E8F9F1] via-[#FFFDF6] to-[#FFF0F0] flex items-center justify-center px-6 text-center">
            <p className="font-display text-[14px] font-bold text-[#004D40]">
              {activeSlide.caption}
            </p>
          </div>
        )}

        {/* Measured bottom contrast scrim for readable caption */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#003B31]/75 via-[#003B31]/28 to-transparent"
        />

        <p className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 font-display text-[12px] sm:text-[13px] font-bold text-white drop-shadow-sm truncate">
          {activeSlide.caption}
        </p>

        {/* Previous Slide Button */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous CSR photo"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/95 backdrop-blur-sm text-[#00695C] border border-[#DDEBE5] shadow-[0_8px_18px_-6px_rgba(0,77,64,0.4)] flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
        </button>

        {/* Next Slide Button */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next CSR photo"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/95 backdrop-blur-sm text-[#00695C] border border-[#DDEBE5] shadow-[0_8px_18px_-6px_rgba(0,77,64,0.4)] flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>

      {/* Carousel Indicators */}
      <div
        role="tablist"
        aria-label="Select CSR highlight photo"
        className="flex items-center justify-center gap-1"
      >
        {CSR_CAROUSEL_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Show slide ${idx + 1}: ${slide.caption}`}
              onClick={() => setActiveIndex(idx)}
              className="inline-flex items-center justify-center min-h-[28px] px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-200 ${
                  isCurrent
                    ? 'w-6 bg-[#00695C]'
                    : 'w-2 bg-[#E8F9F1] hover:bg-[#B7DFD1]'
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
};
