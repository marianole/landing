"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

type Props = {
  /** The last phrase is the one shown on load and without JavaScript. */
  phrases: readonly string[];
  className?: string;
};

/** Typing timings from the design "wowi-web" (27/12/2026), in milliseconds. */
const timings = { start: 2200, type: 85, erase: 38, pauseFull: 1900, pauseEmpty: 0 };

/**
 * The Hero's rotating word, typed letter by letter as in the design.
 * Starts with the last phrase complete. With reduced motion it doesn't change.
 * Visual only: the text for screen readers is complete in the H1.
 */
export function RotatingWord({ phrases, className }: Props) {
  const last = phrases.length - 1;
  const [text, setText] = useState(phrases[last] ?? "");
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    // With reduced motion the word stays as it is; when the setting changes, the typing
    // stops, the last phrase comes back complete, and (without reduced motion) starts over.
    if (reducedMotion) return;
    let timer: number | undefined;
    let index = last;
    let letters = phrases[last]?.length ?? 0;
    let erasing = true;

    function step() {
      const phrase = phrases[index] ?? "";
      if (!erasing) {
        letters += 1;
        setText(phrase.slice(0, letters));
        if (letters >= phrase.length) {
          erasing = true;
          timer = window.setTimeout(step, timings.pauseFull);
          return;
        }
        timer = window.setTimeout(step, timings.type);
        return;
      }
      letters -= 1;
      setText(phrase.slice(0, letters));
      if (letters <= 0) {
        erasing = false;
        index = (index + 1) % phrases.length;
        timer = window.setTimeout(step, timings.pauseEmpty);
        return;
      }
      timer = window.setTimeout(step, timings.erase);
    }

    timer = window.setTimeout(step, timings.start);
    return () => {
      window.clearTimeout(timer);
      setText(phrases[last] ?? "");
    };
  }, [phrases, last, reducedMotion]);

  return <span className={className}>{text}</span>;
}
