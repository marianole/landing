"use client";

import { useEffect } from "react";
import type { SectionTone } from "./Section";

/** Tone of the page when no section crosses the middle of the screen (the Hero's). */
const defaultTone: SectionTone = "cream";

/**
 * Approved exception (e) in diseno.md: the page takes the color of the section that crosses
 * the middle of the screen and fades between them, as in sketch v31. It marks <html> with
 * data-page-tone (the CSS does the rest) and, once that first tone is painted, data-page-fade
 * (the fade; instant with reduced motion). Without JavaScript the mark never appears and each
 * section keeps its own background. Renders nothing.
 */
export function PageTone() {
  useEffect(() => {
    const root = document.documentElement;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main [data-tone]"));
    let frame: number | undefined;

    function apply() {
      frame = undefined;
      const middle = window.innerHeight * 0.5;
      const active = sections.find((section) => {
        const box = section.getBoundingClientRect();
        return box.top <= middle && box.bottom > middle;
      });
      const tone = active?.dataset.tone ?? defaultTone;
      if (root.dataset.pageTone !== tone) root.dataset.pageTone = tone;
    }

    function schedule() {
      if (frame === undefined) frame = window.requestAnimationFrame(apply);
    }

    // The first tone is set without fading (the page may load halfway down); the fade is
    // switched on two frames later, once that tone is painted.
    apply();
    let start = window.requestAnimationFrame(() => {
      start = window.requestAnimationFrame(() => {
        root.dataset.pageFade = "";
      });
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(start);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      delete root.dataset.pageTone;
      delete root.dataset.pageFade;
    };
  }, []);

  return null;
}
