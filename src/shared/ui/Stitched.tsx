import { cx } from "@/shared/lib/cx";
import styles from "./Stitched.module.css";

type Props = {
  /** The stitched word. */
  text: string;
  /** Color of the stitching. */
  thread: "lime" | "sand";
  /** Mark attached to the word (without stitching), e.g. the final period. */
  end?: string;
};

/** Stitched word from sketch v31: Hilo Regular with the Hilo Puntada stitching on top. */
export function Stitched({ text, thread, end = "" }: Props) {
  return (
    <span className={cx(styles.stitched, styles[`thread-${thread}`])} data-t={text}>
      {text}
      {end}
    </span>
  );
}
