import type { ReactNode } from "react";
import { cx } from "@/shared/lib/cx";
import styles from "./SectionLead.module.css";

type Props = {
  /** Text color, as in the sketch: lavender on ink, violet gray or ink on light tones. */
  color: "lavender" | "violet-gray" | "ink";
  /**
   * The section's own classes and, through CSS variables, its measures: `--section-lead-max`,
   * `--section-lead-top`, `--section-lead-size` and `--section-lead-leading`.
   */
  className?: string;
  children: ReactNode;
};

/** The short paragraph under a section title (Services, Team, FAQ, Contact), as in sketch v31. */
export function SectionLead({ color, className, children }: Props) {
  return <p className={cx(styles.lead, styles[color], className)}>{children}</p>;
}
