import type { ReactNode } from "react";
import styles from "./BarTitle.module.css";

type Props = {
  className?: string;
  children: ReactNode;
};

/** Section title (H2) with the lime bar underneath, as in sketch v31. */
export function BarTitle({ className, children }: Props) {
  return <h2 className={[styles.title, className].filter(Boolean).join(" ")}>{children}</h2>;
}
