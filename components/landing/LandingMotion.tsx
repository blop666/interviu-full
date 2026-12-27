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

    page.classList.add("landing-motion-ready");

    const animated = Array.from(page.querySelectorAll<HTMLElement>("[data-landing-motion]"));
    const parents = new Set(animated.map((element) => element.parentElement).filter(Boolean));
    for (const parent of parents) {
      const children = animated.filter((element) => element.parentElement === parent);
      children.forEach((element, index) => {
        element.style.setProperty("--landing-delay", `${Math.min(index, 5) * 80}ms`);
      });
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    animated.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      page.classList.remove("landing-motion-ready");
    };
  }, []);

  return null;
}
