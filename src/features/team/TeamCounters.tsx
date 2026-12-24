"use client";

import { useRef, type CSSProperties } from "react";
import type { TeamCounter } from "@/content/team";
import { useInView } from "@/shared/hooks/useInView";
import { cx } from "@/shared/lib/cx";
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

  // Each counter rolls on its own and drops back to zero when it leaves the screen.
  useInView(ref, {
    threshold: 0.6,
    targets: (list) => Array.from(list.querySelectorAll<HTMLElement>("[data-counter]")),
    start(_list, items) {
      for (const item of items) item.dataset.counter = "start";
    },
    onChange(item, inView) {
      item.dataset.counter = inView ? "rolling" : "start";
    },
    stop(_list, items) {
      for (const item of items) item.dataset.counter = "";
    },
  });

  return (
    <ul ref={ref} className={cx(styles.counters, styles.reveal)}>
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
