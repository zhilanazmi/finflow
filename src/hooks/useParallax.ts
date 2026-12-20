import { useEffect, useRef } from 'react';

/**
 * Subtle, transform-only parallax.
 *
 * Attach the returned ref to the app root. On scroll (window and/or the
 * [data-app-scroll] container, whichever actually scrolls) this sets three
 * clamped CSS variables on the root via requestAnimationFrame:
 *   --parallax-slow / --parallax-mid / --parallax-fast
 * Decorative layers consume them through the .parallax-* classes in
 * index.css. Offsets stay small (max 32px) to avoid motion sickness, and
 * everything is disabled when the user prefers reduced motion.
 */
export function useParallaxRoot<T extends HTMLElement>() {
  const rootRef = useRef<T | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scroller = root.querySelector<HTMLElement>('[data-app-scroll]');
    let rafId = 0;
    let ticking = false;
    let lastY = -1;

    const clamp = (value: number, max: number) =>
      Math.max(0, Math.min(value, max));

    const update = () => {
      ticking = false;
      if (media.matches) return;
      const y = Math.max(window.scrollY || 0, scroller?.scrollTop || 0);
      if (Math.abs(y - lastY) < 0.5) return;
      lastY = y;
      root.style.setProperty('--parallax-slow', `${clamp(y * 0.05, 32).toFixed(1)}px`);
      root.style.setProperty('--parallax-mid', `${clamp(y * 0.035, 24).toFixed(1)}px`);
      root.style.setProperty('--parallax-fast', `${clamp(y * 0.02, 16).toFixed(1)}px`);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafId = window.requestAnimationFrame(update);
    };

    const reset = () => {
      lastY = -1;
      root.style.setProperty('--parallax-slow', '0px');
      root.style.setProperty('--parallax-mid', '0px');
      root.style.setProperty('--parallax-fast', '0px');
    };

    const onMediaChange = () => {
      if (media.matches) {
        reset();
      } else {
        onScroll();
      }
    };

    if (media.matches) {
      reset();
    } else {
      update();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    scroller?.addEventListener('scroll', onScroll, { passive: true });
    media.addEventListener('change', onMediaChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      scroller?.removeEventListener('scroll', onScroll);
      media.removeEventListener('change', onMediaChange);
    };
  }, []);

  return rootRef;
}
