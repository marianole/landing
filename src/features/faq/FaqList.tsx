"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { FaqItem } from "@/content/faq";
import styles from "./FaqList.module.css";

type Props = {
  items: readonly FaqItem[];
};

const noSubscription = () => () => {};

/**
 * The FAQ questions, as in sketch v31: all closed on load; a click (or Enter / Space) opens
 * one and closes the others, and a second click closes it. Hover and focus don't open them.
 * Before JavaScript runs (and without it) every answer shows.
 */
export function FaqList({ items }: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  // False on the server and while hydrating; true once the page is interactive.
  const interactive = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  // Transitions start two frames after the answers collapse, so the collapse itself is instant.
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
    <div ref={root} className={styles.list} data-ready={interactive ? "" : undefined}>
      {items.map((item, i) => {
        const open = !interactive || i === active;
        const buttonId = `${id}-button-${i}`;
        const panelId = `${id}-panel-${i}`;
        return (
          <div key={item.question} className={styles.item} data-open={open ? "" : undefined}>
            <h3 className={styles.heading}>
              <button
                type="button"
                id={buttonId}
                className={styles.button}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setActive((current) => (current === i ? null : i))}
              >
                <span>{item.question}</span>
                <span className={styles.icon} aria-hidden="true" />
              </button>
            </h3>
            <div id={panelId} className={styles.panel}>
              <div className={styles.panelInner}>
                <p className={styles.answer}>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
