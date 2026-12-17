import type { ReactNode } from "react";
import styles from "./Section.module.css";

export type SectionTone =
  "cream" | "sand" | "white" | "violet" | "ink" | "lime-soft" | "lavender" | "lime";
export type SectionStripe = "lime" | "violet" | "ink";
export type SectionHeight = "small" | "medium" | "large" | "extra";
export type SectionPadding = "normal" | "hero" | "giant";
export type SectionWidth = "normal" | "wide";

/** How screen readers name the section: a label, or the id of a heading inside it. */
type Naming =
  | {
      /** Section name for screen readers. */
      label: string;
      labelledBy?: never;
    }
  | {
      label?: never;
      /** Id of the section's own heading, used as its name (avoids naming it twice). */
      labelledBy: string;
    };

type Props = Naming & {
  id: string;
  /** Background and text color. On the home page, PageTone fades the page to it on scroll. */
  tone: SectionTone;
  /** Color of the top stripe. No stripe if omitted. */
  stripe?: SectionStripe;
  /** Minimum height, close to the sketch. */
  height?: SectionHeight;
  /**
   * "hero" leaves room at the top for the fixed header, with the sketch's padding.
   * "giant" shrinks the top padding: the giant background word takes that space.
   */
  padding?: SectionPadding;
  /** "wide" uses the sketch's wider content box (1360 px), as in Services. */
  width?: SectionWidth;
  /** Static background texture over the tone (the Hero's dot grid, as in the sketch). */
  pattern?: "dots";
  children?: ReactNode;
  /** Content that spans the whole section width, after the content box (the Reviews strip). */
  fullWidth?: ReactNode;
};

export function Section({
  id,
  label,
  labelledBy,
  tone,
  stripe,
  height,
  padding = "normal",
  width = "normal",
  pattern,
  children,
  fullWidth,
}: Props) {
  const classes = [
    styles.section,
    stripe ? styles[`stripe-${stripe}`] : undefined,
    height ? styles[`height-${height}`] : undefined,
    padding === "normal" ? undefined : styles[`padding-${padding}`],
    pattern ? styles[`pattern-${pattern}`] : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      id={id}
      aria-label={label}
      aria-labelledby={labelledBy}
      className={classes}
      data-tone={tone}
    >
      <div
        className={[styles.container, width === "wide" ? styles.wide : undefined]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </div>
      {fullWidth}
    </section>
  );
}
