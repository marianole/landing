"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { ProcessStep } from "@/content/process";
import styles from "./ProcessSteps.module.css";

type Props = {
  steps: readonly ProcessStep[];
  /** The decorative phone. Its screen follows the open step (via `data-step`). */
  phone: ReactNode;
};

const noSubscription = () => () => {};

/**
 * Approved exception (m) in diseno.md: the Process steps as an accordion, as in sketch v31.
 * One step is always open (the first on load); a step opens on hover, keyboard focus or tap.
 * Before JavaScript runs (and without it) every step is open, so all the text shows.
 */
export function ProcessSteps({ steps, phone }: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // False on the server and while hydrating; true once the page is interactive.
  const interactive = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  // Transitions start two frames after the steps collapse, so the collapse itself is instant.
  useEffect(() => {
    if (!interactive) return;
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        if (root.current) root.current.dataset.animate = "";
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [interactive]);

  return (
    <div ref={root} className={styles.layout} data-ready={interactive ? "" : undefined}>
      <ol className={styles.list}>
        {steps.map((step, i) => {
          const open = !interactive || i === active;
          const buttonId = `${id}-button-${i}`;
          const panelId = `${id}-panel-${i}`;
          return (
            <li key={step.title} className={styles.step} data-open={open ? "" : undefined}>
              <h3 className={styles.heading}>
                <button
                  type="button"
                  id={buttonId}
                  className={styles.button}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  {step.title}
                </button>
              </h3>
              <div id={panelId} className={styles.panel}>
                <div className={styles.panelInner}>
                  <p className={styles.text}>{step.text}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <div className={styles.phone} data-step={active} aria-hidden="true">
        {phone}
      </div>
    </div>
  );
}
