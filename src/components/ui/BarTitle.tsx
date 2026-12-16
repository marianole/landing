import type { ReactNode } from "react";
import styles from "./BarTitle.module.css";

type Props = {
  className?: string;
  /** Color of the bar under the title: lime (default) or violet (light sections, like Process). */
  bar?: "lime" | "violet";
  children: ReactNode;
};

/** Section title (H2) with a bar underneath, as in sketch v31. */
export function BarTitle({ className, bar = "lime", children }: Props) {
  return (
    <h2
      className={[styles.title, bar === "violet" ? styles.violet : undefined, className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </h2>
  );
}
