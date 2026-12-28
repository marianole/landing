import type { SectionTitleText } from "./types";

/** A paragraph split in parts; the `strong` ones go in bold. */
export type RichText = readonly { text: string; strong?: boolean }[];

/** Team section copy on the home page (the "Experiencia" section). */
export const team = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: "Equipo",
  /** The title comes in word by word, on one line on desktop; the highlight goes in violet. */
  title: { start: "Un equipo detrás de", highlight: "cada web." } satisfies SectionTitleText,
  lead: "Diseño y programación trabajan juntos, desde el primer boceto hasta que tu web está online.",
  columns: [
    {
      side: "code",
      title: "Programación",
      subtitle: "Que todo funcione.",
      text: [
        { text: "Desde 2020 hacemos plataformas que usan miles de personas por día: " },
        {
          text: "pagos con el celular para una billetera virtual, el carrito de compras de una app de delivery y los pedidos de un servicio de emergencias médicas",
          strong: true,
        },
        {
          text: ". También hicimos la web de un centro de psicología y un juego interactivo para una conferencia de psicólogos.",
        },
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
} as const;

export type TeamColumn = (typeof team.columns)[number];
export type TeamCounter = (typeof team.counters)[number];
