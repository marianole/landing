"use client";

import { useRef, type ReactNode } from "react";
import { useInView } from "@/shared/hooks/useInView";

type Props = {
  className?: string;
  children: ReactNode;
};

/**
 * Approved exception (t) in diseno.md: pauses the reviews strip while it is off screen by
 * marking it with data-offscreen (the CSS pauses the animation). Hover, focus and reduced
 * motion are handled in CSS. Without JavaScript the strip simply keeps moving.
 */
export function ReviewsStrip({ className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useInView(ref, {
    // The CSS already stops the strip with reduced motion; pausing it off screen is harmless.
    skipWithReducedMotion: false,
    onChange(element, visible) {
      if (visible) delete element.dataset.offscreen;
      else element.dataset.offscreen = "";
    },
    stop(element) {
      delete element.dataset.offscreen;
    },
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
