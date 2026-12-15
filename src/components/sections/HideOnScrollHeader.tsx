"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  className?: string;
  children: ReactNode;
};

/** Past this point it may hide when scrolling down (as in the sketch). */
const threshold = 300;

/**
 * The header's <header>: hides when scrolling down and comes back when scrolling up.
 * Without JavaScript it stays visible. It never hides with focus inside or with reduced motion.
 */
export function HideOnScrollHeader({ className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      const focusInside = ref.current?.contains(document.activeElement) ?? false;
      setHidden(y > lastY && y > threshold && !focusInside && !reducedMotion.matches);
      lastY = y;
    }

    function onFocusIn() {
      setHidden(false);
    }

    const header = ref.current;
    window.addEventListener("scroll", onScroll, { passive: true });
    header?.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("scroll", onScroll);
      header?.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return (
    <header ref={ref} className={className} data-hidden={hidden ? "true" : undefined}>
      {children}
    </header>
  );
}
