import { cx } from "@/shared/lib/cx";
import { RevealWord } from "./RevealWord";
import styles from "./SectionTitle.module.css";

type Props = {
  /** The title, or its first part when there is an accent. */
  start: string;
  /** The last words, in Hilo Bold. */
  accent?: string;
  /** Color of the accent. */
  accentColor?: "lime" | "violet";
  /**
   * Text color: the section's (or page's) tone by default; "white" or "ink" fix it, as in the
   * sketch's Services and Team.
   */
  tone?: "inherit" | "white" | "ink";
  /** The words rise one by one when the nearest `RevealOnView` reveals them. */
  reveal?: boolean;
  /** A bar under the title, as in sketch v31 (Process). */
  bar?: "lime" | "violet";
  /** On one line from 901 px up, as in the sketch (all but Process). */
  oneLine?: boolean;
  /**
   * The section's own spacing and, through CSS variables, its sizes: `--section-title-size`,
   * `--section-title-size-desktop` (901 px and up), `--section-title-tracking`, the bar's
   * `--section-bar-*` and RevealWord's `--word-duration` and `--word-stagger`.
   */
  className?: string;
};

/** Splits a title into its words, for the word-by-word reveal. */
function words(text: string) {
  return text.split(" ").filter(Boolean);
}

/**
 * Section title (H2) of the home page, as in sketch v31: Barlow 900 with an optional accent in
 * Hilo Bold (approved exceptions (j), (l), (t), (u) and (v) in diseno.md). It doesn't balance
 * its lines, so it breaks where the sketch does.
 */
export function SectionTitle({
  start,
  accent,
  accentColor = "violet",
  tone = "inherit",
  reveal = false,
  bar,
  oneLine = true,
  className,
}: Props) {
  const classes = cx(
    styles.title,
    tone !== "inherit" && styles[tone],
    oneLine && styles.oneLine,
    bar && styles.bar,
    bar === "violet" && styles.barViolet,
    className,
  );
  const accentClass = cx(styles.accent, accentColor === "lime" ? styles.lime : styles.violet);

  if (reveal) {
    const startWords = words(start);
    const accentWords = accent ? words(accent) : [];
    return (
      <h2 className={classes}>
        {startWords.map((word, i) => (
          <span key={i}>
            <RevealWord text={word} index={i} />{" "}
          </span>
        ))}
        {accentWords.length > 0 ? (
          <span className={accentClass}>
            {accentWords.map((word, i) => (
              <span key={i}>
                {i > 0 ? " " : null}
                <RevealWord text={word} index={startWords.length + i} />
              </span>
            ))}
          </span>
        ) : null}
      </h2>
    );
  }

  return (
    <h2 className={classes}>
      {start}
      {accent ? (
        <>
          {" "}
          <span className={accentClass}>{accent}</span>
        </>
      ) : null}
    </h2>
  );
}
