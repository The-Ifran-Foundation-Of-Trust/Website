"use client";

import { useEffect } from "react";

export function ScrollRevealInit() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      // If reduced motion is preferred or observer not supported, reveal everything immediately
      document.querySelectorAll(".reveal").forEach((el) => {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            // Re-entry requirement: reset when element exits viewport so animation replays upon re-entering
            entry.target.classList.remove("is-visible");
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    const observeNewElements = () => {
      const elements = document.querySelectorAll(".reveal:not([data-reveal-observed])");
      elements.forEach((el) => {
        el.setAttribute("data-reveal-observed", "true");
        observer.observe(el);
      });
    };

    observeNewElements();

    // Use MutationObserver to observe newly rendered elements without polling or scroll listeners
    const mutationObserver = new MutationObserver(() => {
      observeNewElements();
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return null;
}
