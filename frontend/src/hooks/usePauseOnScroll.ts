import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

type Options = {
  /** Minimum vertical page scroll (px) before stopping the active video */
  verticalThreshold?: number;
  /** Minimum horizontal carousel scroll (px) before stopping the active video */
  horizontalThreshold?: number;
  /** Minimum visible ratio before stopping when card leaves viewport */
  minVisibleRatio?: number;
};

/**
 * Stops or pauses an active video when the user scrolls the page or carousel,
 * or when the video scrolls out of view, so clicking it again reopens it cleanly.
 */
export function usePauseOnScroll(
  targetRef: RefObject<HTMLElement | null>,
  isPlaying: boolean,
  onStop: () => void,
  options: Options = {},
) {
  const {
    verticalThreshold = 90,
    horizontalThreshold = 120,
    minVisibleRatio = 0.35,
  } = options;

  const onStopRef = useRef(onStop);
  onStopRef.current = onStop;

  useEffect(() => {
    if (!isPlaying) return;

    const el = targetRef.current;
    const activatedAt = performance.now();
    const startScrollY = window.scrollY;
    const scrollParent = el?.closest(
      '.home-media-marquee, .svcd-video-track, .reviews-v3-carousel-track',
    ) as HTMLElement | null;
    const startScrollLeft = scrollParent ? scrollParent.scrollLeft : 0;

    let stopped = false;
    let rafId: number | null = null;

    const triggerStop = () => {
      if (stopped || document.fullscreenElement) return;
      stopped = true;
      onStopRef.current();
    };

    const checkScroll = () => {
      rafId = null;
      if (stopped || document.fullscreenElement) return;
      // Ignore tiny focus/touch jitter immediately after click
      if (performance.now() - activatedAt < 120) return;

      if (Math.abs(window.scrollY - startScrollY) >= verticalThreshold) {
        triggerStop();
        return;
      }

      if (
        scrollParent &&
        Math.abs(scrollParent.scrollLeft - startScrollLeft) >= horizontalThreshold
      ) {
        triggerStop();
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(checkScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    scrollParent?.addEventListener('scroll', handleScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (stopped || document.fullscreenElement) return;
          if (performance.now() - activatedAt < 220) return;
          const entry = entries[0];
          if (entry && entry.intersectionRatio < minVisibleRatio) {
            triggerStop();
          }
        },
        { threshold: [0, minVisibleRatio, 0.5] },
      );
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      scrollParent?.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [targetRef, isPlaying, verticalThreshold, horizontalThreshold, minVisibleRatio]);
}
