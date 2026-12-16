"use client";

import { useEffect, useRef, type ReactNode } from "react";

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

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      if (visible) delete element.dataset.offscreen;
      else element.dataset.offscreen = "";
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.offscreen;
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
