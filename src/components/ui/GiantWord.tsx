import type { CSSProperties } from "react";
import styles from "./GiantWord.module.css";

type Props = {
  /** The background word (decorative: not read aloud). Shown in uppercase. */
  text: string;
  /** Color of the word, depending on the section background. */
  tone: "white" | "sand";
};

/**
 * Giant background word of the sketch v31 sections.
 * Spans the width of the nearest container with `container-type: inline-size`; the section
 * sets the width of its word with the `--giant-ratio` variable.
 * Its letters drop in on reveal when placed inside `RevealOnView`.
 */
export function GiantWord({ text, tone }: Props) {
  return (
    <div className={[styles.giant, styles[`tone-${tone}`]].join(" ")} aria-hidden="true">
      {Array.from(text).map((letter, i) => (
        <span
          key={`${letter}-${i}`}
          className={styles.letter}
          style={{ "--i": i } as CSSProperties}
        >
          {letter}
        </span>
      ))}
    </div>
  );
}
