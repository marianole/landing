"use client";

import { useEffect, useState } from "react";

type Props = {
  /** The last phrase is the one shown on load and without JavaScript. */
  phrases: readonly string[];
  className?: string;
};

/** Typing timings from sketch v31, in milliseconds. */
const timings = { type: 75, erase: 38, pauseFull: 1700, pauseEmpty: 300 };

/**
 * The Hero's rotating word, with the sketch's typing effect.
 * Starts with the last phrase complete. With reduced motion it doesn't change.
 * Visual only: the text for screen readers is complete in the H1.
 */
export function RotatingWord({ phrases, className }: Props) {
  const last = phrases.length - 1;
  const [text, setText] = useState(phrases[last] ?? "");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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

    function stop() {
      window.clearTimeout(timer);
      timer = undefined;
      index = last;
      letters = phrases[last]?.length ?? 0;
      erasing = true;
      setText(phrases[last] ?? "");
    }

    function start() {
      if (reducedMotion.matches) return;
      timer = window.setTimeout(step, timings.pauseFull);
    }

    function onPreferenceChange() {
      stop();
      start();
    }

    start();
    reducedMotion.addEventListener("change", onPreferenceChange);
    return () => {
      window.clearTimeout(timer);
      reducedMotion.removeEventListener("change", onPreferenceChange);
    };
  }, [phrases, last]);

  return <span className={className}>{text}</span>;
}
