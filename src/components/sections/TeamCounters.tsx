"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TeamCounter } from "@/content/team";
import styles from "./Team.module.css";

type Props = {
  counters: readonly TeamCounter[];
};

/** Each digit strip holds 0 to 9 three times, so it rolls a long way before it stops. */
const strip = Array.from({ length: 30 }, (_, i) => i % 10);

/**
 * Approved exception (q) in diseno.md: the Team counters roll up like an odometer, as in
 * sketch v31. The final number is in the server HTML (and is what screen readers read);
 * the digit strips start at their final value. Only with JavaScript and without reduced
 * motion does a counter drop to zero and roll up when 60% of it is on screen, and drop
 * back when it leaves.
 */
export function TeamCounters({ counters }: Props) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-counter]"));
    for (const item of items) item.dataset.counter = "start";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const item = entry.target as HTMLElement;
          item.dataset.counter = entry.isIntersecting ? "rolling" : "start";
        }
      },
      { threshold: 0.6 },
    );
    for (const item of items) observer.observe(item);
    return () => {
      observer.disconnect();
      for (const item of items) item.dataset.counter = "";
    };
  }, []);

  return (
    <ul ref={ref} className={[styles.counters, styles.reveal].join(" ")}>
      {counters.map((counter) => (
        <li key={counter.label} className={styles.counter}>
          <span className={styles.number} data-counter="">
            <span className="sr-only">{counter.value + counter.suffix}</span>
            <span className={styles.digits} aria-hidden="true">
              {Array.from(counter.value).map((digit, i) => (
                <span key={i} className={styles.digit}>
                  <span
                    className={styles.strip}
                    style={{ "--digit": Number(digit), "--i": i } as CSSProperties}
                  >
                    {strip.map((n, k) => (
                      <span key={k}>{n}</span>
                    ))}
                  </span>
                </span>
              ))}
              {counter.suffix ? <span className={styles.suffix}>{counter.suffix}</span> : null}
            </span>
          </span>
          <span className={styles.counterLabel}>{counter.label}</span>
        </li>
      ))}
    </ul>
  );
}
