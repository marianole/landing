"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import type { FanCard } from "@/content/hero";
import { useInView } from "@/shared/hooks/useInView";
import { cx } from "@/shared/lib/cx";
import styles from "./HeroFan.module.css";

type Props = {
  /** List name for screen readers. */
  label: string;
  cards: readonly FanCard[];
  /** What stands in front of the fan (the mascot). */
  children: ReactNode;
};

/**
 * The fan opens while it is between 12 % from the top and 22 % from the bottom of the screen,
 * and folds back when it leaves, as in the design.
 */
const openBand = "-12% 0px -22% 0px";

/** Requested image size: the largest card icon (desktop `--fan-card-image`). */
const imageSizes = "62px";

/**
 * Hero fan (approved exception (a) in diseno.md): as it comes into view, the cards open behind
 * the mascot (a fan that floats and lifts on hover on desktop, rows on mobile). The server
 * renders the fan already open: if JavaScript fails or motion is reduced, it stays open and still.
 */
export function HeroFan({ label, cards, children }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const middle = (cards.length - 1) / 2;

  useInView(rootRef, {
    rootMargin: openBand,
    start(root) {
      root.dataset.motion = "on";
    },
    onChange(root, open) {
      if (open) root.dataset.open = "true";
      else delete root.dataset.open;
    },
    stop(root) {
      delete root.dataset.motion;
      delete root.dataset.open;
    },
  });

  return (
    <div ref={rootRef} className={styles.root}>
      <ul className={styles.fan} aria-label={label}>
        {cards.map((card, i) => (
          <li
            key={card.text}
            className={styles.blade}
            style={{ "--k": i - middle } as CSSProperties}
          >
            <div className={cx(styles.card, styles[card.tone])}>
              <Image
                src={card.image.src}
                width={card.image.width}
                height={card.image.height}
                alt=""
                sizes={imageSizes}
                className={styles.image}
              />
              <span className={styles.text}>{card.text}</span>
              <span className={styles.detail}>{card.detail}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className={styles.mascot}>{children}</div>
    </div>
  );
}
