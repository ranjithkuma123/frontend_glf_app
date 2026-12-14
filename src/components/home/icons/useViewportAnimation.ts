import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight IntersectionObserver hook that plays animated 2D cartoon
 * illustrations when they enter the viewport and pauses them when scrolled
 * far outside the viewport (or when prefers-reduced-motion is enabled).
 */
export function useViewportAnimation() {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof window === 'undefined') {
      return;
    }

    const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (reducedMotionQuery?.matches) {
      setIsPlaying(false);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setIsPlaying(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsPlaying(entry.isIntersecting);
        }
      },
      {
        rootMargin: '80px 0px',
        threshold: 0.05,
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { containerRef, isPlaying };
}
