'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const STEP_MS = 70;
const MAX_STEPS = 5;

/**
 * Lets cards marked `data-rise` settle in once as they scroll into view (the
 * guide's "reveal as they enter the viewport, trigger once"), without ever
 * hiding content: nothing is hidden before it is observed, cards already on
 * screen are left alone, and reduced motion or a failed script means no motion.
 */
export function RiseObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        const arriving: HTMLElement[] = [];
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          const first = !seen.has(target);
          seen.add(target);
          if (!entry.isIntersecting) continue;
          observer.unobserve(target);
          // Already on screen when the page was ready: leave it as it is.
          if (!first) arriving.push(target);
        }
        arriving
          .sort((a, b) =>
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
          )
          .forEach((target, index) => {
            target.style.setProperty('--rise-delay', `${Math.min(index, MAX_STEPS) * STEP_MS}ms`);
            target.classList.add('risen');
          });
      },
      { rootMargin: '0px 0px -4% 0px' },
    );

    for (const element of document.querySelectorAll('[data-rise]:not(.risen)')) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
