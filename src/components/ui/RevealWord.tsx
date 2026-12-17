import type { CSSProperties } from "react";
import styles from "./RevealWord.module.css";

type Props = {
  text: string;
  /** Position in the title: each word waits `--word-stagger` more than the one before. */
  index: number;
};

/**
 * One title word that rises from below its line when its `RevealOnView` reveals it.
 * The title sets the timing with `--word-duration` and `--word-stagger`.
 * Without JavaScript or with reduced motion it is just visible text.
 */
export function RevealWord({ text, index }: Props) {
  return (
    <span className={styles.word}>
      <span className={styles.reveal} style={{ "--i": index } as CSSProperties}>
        {text}
      </span>
    </span>
  );
}
