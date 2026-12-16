/** A paragraph split in parts; the `strong` ones go in bold. */
export type RichText = readonly { text: string; strong?: boolean }[];

/** Team section copy on the home page (the "Experiencia" section). */
export const team = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: "Equipo",
  /** The title comes in word by word, on one line on desktop; the highlight goes in violet. */
  title: {
    words: ["Un", "equipo", "detrás", "de"],
    highlight: ["cada", "web."],
  },
  lead: "Diseño y programación trabajan juntos, desde el primer boceto hasta que tu web está online.",
  columns: [
    {
      side: "code",
      title: "Programación",
      subtitle: "Que todo funcione.",
      text: [
        {
          text: "Un equipo especializado en desarrollo y programación desde 2020, con formación de ",
        },
        { text: "Técnico en Desarrollo de Apps Móviles (UNLaM)", strong: true },
        { text: "." },
      ],
      image: { src: "/img/felt-code.webp", width: 491, height: 352 },
    },
    {
      side: "design",
      title: "Diseño y estrategia",
      subtitle: "Que se vea como querés.",
      text: [
        { text: "Un equipo dedicado a construir la marca de cada proyecto: " },
        { text: "logos, paleta de colores y tipografías", strong: true },
        { text: ", con cada pantalla pensada para celular y computadora." },
      ],
      image: { src: "/img/felt-swatches.webp", width: 444, height: 438 },
    },
  ],
  closing: {
    /** `highlight` goes in Hilo Bold, in the sketch's green. */
    highlight: "Juntos",
    rest: " ponemos en cada web la experiencia de productos donde todo tiene que andar bien.",
  },
  /** Counters: the digits roll up to `value` as in the sketch; `suffix` follows them. */
  counters: [
    { value: "6", suffix: "", label: "años de experiencia" },
    { value: "8", suffix: "+", label: "desarrollos desde cero" },
    { value: "100", suffix: "%", label: "a medida" },
  ],
  /** Where the team has worked. Plain names, not links or logos. */
  experience: {
    label: "Experiencia en",
    places: ["MODO", "PedidosYa", "Emergencias Médicas", "Centro PsicoSol"],
  },
} as const;

export type TeamColumn = (typeof team.columns)[number];
export type TeamCounter = (typeof team.counters)[number];
