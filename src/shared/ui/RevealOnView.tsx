"use client";

import { useRef, type ReactNode } from "react";
import { useInView } from "@/shared/hooks/useInView";
import { isOnScreen } from "@/shared/lib/motion";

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

  useInView(ref, {
    threshold,
    rootMargin: margin,
    once: true,
    start(element) {
      if (isOnScreen(element.getBoundingClientRect(), window.innerHeight)) return false;
      element.dataset.reveal = "waiting";
    },
    onChange(target, inView) {
      if (inView) target.dataset.reveal = "visible";
    },
    stop(element) {
      delete element.dataset.reveal;
    },
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
