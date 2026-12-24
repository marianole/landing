"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./Services.module.css";

type Props = {
  className: string;
  style?: CSSProperties;
  /** The button that turns the card around, and the one that turns it back (keyboard only). */
  flipLabels: { open: string; close: string };
  /** Everything on the front, except the flip button. */
  front: ReactNode;
  /** What the service includes, on the back. */
  back: ReactNode;
};

/** The flip button's icon: two arrows going around (approved exception (x)). */
const flipIcon = "M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5";

/** Desktop and tablet turn the card around; on mobile the list opens under it. */
const turnsAround = "(min-width: 901px)";

/**
 * Approved exception (x) in diseno.md: a Services card that turns around to show what the
 * service includes, as in the design file "wowi-web final". On desktop it turns with the
 * mouse over it (CSS only, also without JavaScript) and with the button or a tap on the card;
 * on mobile the button opens the list under the card. The back is hidden from the keyboard
 * and screen readers while the front shows.
 */
export function ServiceCard({ className, style, flipLabels, front, back }: Props) {
  const [flipped, setFlipped] = useState(false);
  const backId = useId();
  const root = useRef<HTMLElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Only with JavaScript running can the buttons turn the card (CSS hides them otherwise).
  useEffect(() => {
    if (root.current) root.current.dataset.flip = "ready";
  }, []);

  function toggleFromCard(event: MouseEvent<HTMLElement>) {
    // Links and the flip button handle their own clicks.
    if ((event.target as HTMLElement).closest("a, button")) return;
    setFlipped((value) => !value);
  }

  /** When the card turns around, the focus goes with it to the side that shows. */
  function turn(next: boolean) {
    setFlipped(next);
    if (!window.matchMedia(turnsAround).matches) return;
    requestAnimationFrame(() => (next ? closeButton : openButton).current?.focus());
  }

  function resetOnLeave() {
    if (window.matchMedia("(hover: hover)").matches) setFlipped(false);
  }

  return (
    <article
      className={className}
      style={style}
      ref={root}
      data-flipped={flipped ? "" : undefined}
      onClick={toggleFromCard}
      onMouseLeave={resetOnLeave}
    >
      <div className={styles.inner}>
        <div className={styles.front}>
          <button
            type="button"
            className={styles.flip}
            aria-expanded={flipped}
            aria-controls={backId}
            ref={openButton}
            onClick={() => turn(!flipped)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.flipIcon}>
              <path d={flipIcon} />
            </svg>
            {flipLabels.open}
          </button>
          {front}
        </div>
        <div className={styles.back} id={backId}>
          <button
            type="button"
            className={cx(styles.flip, styles.flipBack)}
            ref={closeButton}
            onClick={() => turn(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.flipIcon}>
              <path d={flipIcon} />
            </svg>
            {flipLabels.close}
          </button>
          {back}
        </div>
      </div>
    </article>
  );
}
