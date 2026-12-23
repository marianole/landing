import { RevealOnView } from "@/components/sections/RevealOnView";
import styles from "./GiantWord.module.css";

type Props = {
  /** The background word (decorative: not read aloud). Shown in uppercase. */
  text: string;
};

/** The word comes in once its top passes 86 % of the screen height, as in the design. */
const revealBand = "0px 0px -14% 0px";

/**
 * Giant background word of the home page sections.
 * Spans the width of the nearest container with `container-type: inline-size`; the section
 * sets the width of its word with the `--giant-ratio` variable.
 * Its color follows the text color of the page or section tone (as in the sketch).
 * Approved exception (w) in diseno.md: it fades in and rises as it comes into view, as in the
 * design "wowi-web final". Without JavaScript or with reduced motion it is there from the start.
 */
export function GiantWord({ text }: Props) {
  return (
    <RevealOnView className={styles.reveal} threshold={0} margin={revealBand}>
      <div className={styles.giant} aria-hidden="true">
        {/* One element per letter: the word is decorative and too faint on purpose to be read as text. */}
        {Array.from(text).map((letter, i) => (
          <span key={`${letter}-${i}`}>{letter}</span>
        ))}
      </div>
    </RevealOnView>
  );
}
