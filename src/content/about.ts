import { home } from "./home";

/** A piece of the About sentence. `highlight` shows it in Hilo Bold, in lime. */
export type AboutPart = { text: string; highlight?: boolean };

/** About section copy. */
export const about = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: "Nosotros",
  /** Section heading, only for screen readers (the sentence is what shows). */
  heading: home.sections.about,
  /** The sentence, in pieces. Spaces stay inside the pieces, as they are read. */
  sentence: [
    { text: "Del otro lado hay " },
    { text: "personas,", highlight: true },
    {
      text: " no una plantilla. Te escuchamos sin apuro, te explicamos todo en simple y armamos tu web ",
    },
    { text: "con vos,", highlight: true },
    { text: " con fechas claras desde el principio." },
  ],
} as const;
