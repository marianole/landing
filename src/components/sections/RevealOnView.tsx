"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  className?: string;
  /** How much of the element must be on screen to reveal it (as in the sketch). */
  threshold?: number;
  /** Grows or shrinks the screen area that counts as "in view" (IntersectionObserver rootMargin). */
  margin?: string;
  children: ReactNode;
};

/**
 * Triggers the sketch's reveal animations when the section scrolls into view.
 * Sets data-reveal="waiting" and then "visible"; the section's CSS decides what moves.
 * Without JavaScript, with reduced motion, or if already visible on load, it hides nothing.
 */
export function RevealOnView({ className, threshold = 0.15, margin, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = element.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return;

    element.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        element.dataset.reveal = "visible";
        observer.disconnect();
      },
      { threshold, rootMargin: margin },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, [threshold, margin]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
