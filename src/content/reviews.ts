/** Card colors, in the sketch's order: cream, ink (white text) and white. */
export type ReviewTone = "cream" | "ink" | "white";

export type Review = {
  /** What the client said, in their own words. */
  quote: string;
  name: string;
  /** The client's field, never their brand. */
  field: string;
  /** Letter in the round avatar. */
  initial: string;
};

/**
 * Reviews section copy on the home page ("Opiniones").
 * The placeholders ([comentario real], [nombre], [rubro], "?") must be replaced with real
 * reviews, with each client's permission, before publishing. Never invent them.
 */
export const reviews = {
  title: "Lo que dicen de cada proyecto.",
  items: [
    { quote: "[comentario real]", name: "Sol", field: "Un centro de salud", initial: "S" },
    { quote: "[comentario real]", name: "[nombre]", field: "[rubro]", initial: "?" },
    { quote: "[comentario real]", name: "[nombre]", field: "[rubro]", initial: "?" },
  ] satisfies readonly Review[],
} as const;
