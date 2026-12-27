"use client";

import { useEffect } from "react";

/**
 * Lightweight equivalent of the landing repo's scroll motion.
 * It observes only marked elements once, rather than installing a scroll loop
 * or a third-party animation runtime.
 */
export function LandingMotion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".landing-page");
    if (!page) return;

    const animated = Array.from(page.querySelectorAll<HTMLElement>("[data-landing-motion]"));
    if (animated.length === 0) return;

    // Keep the page visible until the observer is fully configured. This avoids
    // a blank hero when hydration is delayed or IntersectionObserver is flaky in
    // an embedded browser/screenshot runner.
    page.classList.add("landing-motion-ready");

    const parents = new Set(animated.map((element) => element.parentElement).filter(Boolean));
    for (const parent of parents) {
      const children = animated.filter((element) => element.parentElement === parent);
      children.forEach((element, index) => {
        element.style.setProperty("--landing-delay", `${Math.min(index, 5) * 80}ms`);
      });
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveal = (element: HTMLElement) => element.classList.add("is-in");

    if (reduceMotion || !("IntersectionObserver" in window)) {
      animated.forEach((element) => element.classList.add("is-in"));
      return () => page.classList.remove("landing-motion-ready");
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      // Start slightly before the viewport. The old negative bottom margin could
      // leave the above-the-fold hero hidden in some browsers.
      { rootMargin: "180px 0px", threshold: 0.01 },
    );

    animated.forEach((element) => observer.observe(element));

    // Reveal anything already visible immediately instead of waiting for an
    // observer callback. The timeout is a last-resort safety net: motion must
    // never hide the actual landing content.
    const revealVisible = () => {
      const viewportHeight = window.innerHeight;
      animated.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top < viewportHeight && rect.bottom > 0) reveal(element);
      });
    };
    revealVisible();
    const fallbackReveal = window.setTimeout(() => animated.forEach(reveal), 900);

    return () => {
      window.clearTimeout(fallbackReveal);
      observer.disconnect();
      page.classList.remove("landing-motion-ready");
    };
  }, []);

  return null;
}
