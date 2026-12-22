import { site } from "@/config/site";
import { home } from "./home";

/** Hero copy (section #inicio). The title comes from the home page. */
export const hero = {
  title: home.title,
  /** The last phrase is the title's own: every loop starts and ends with it. */
  phrases: ["tu consultorio.", "tu tienda.", "tu marca.", "tu idea.", `${home.title.end}.`],
  /** The `highlight` part goes with the lime marker. */
  intro: {
    start: "Hacemos tu web a medida, para que ",
    highlight: "más gente te encuentre y te escriba.",
  },
  buttons: [
    { href: "#contacto", text: "Contanos qué necesitás", icon: "right", variant: "solid" },
    { href: "#servicios", text: "Ver servicios", icon: "down", variant: "outline" },
  ],
  mascot: {
    alt: `${site.name}, nuestro erizo de peluche, saludando`,
  },
  /**
   * Fan of cards behind the mascot (approved exception (a) in diseno.md). Their images are
   * decorative; `tone` is the card's background, left to right.
   */
  fan: {
    label: "Modalidad de trabajo",
    cards: [
      {
        text: "100% online",
        detail: "Todo el proceso es a distancia.",
        tone: "violet",
        image: { src: "/img/badge-cloud.webp", width: 494, height: 349 },
      },
      {
        text: "Por videollamada",
        detail: "Charlamos cara a cara, estés donde estés.",
        tone: "lime",
        image: { src: "/img/badge-phone.webp", width: 322, height: 467 },
      },
      {
        text: "Clientes de todo el país",
        detail: "No importa dónde estés.",
        tone: "white",
        image: { src: "/img/badge-compass.webp", width: 429, height: 473 },
      },
      {
        text: "Fechas por escrito",
        detail: "Sabés cuándo está cada parte.",
        tone: "lavender",
        image: { src: "/img/badge-check-seal.webp", width: 470, height: 472 },
      },
      {
        text: "Revisiones incluidas",
        detail: "Ajustamos el diseño con vos.",
        tone: "ink",
        image: { src: "/img/badge-pen.webp", width: 421, height: 444 },
      },
      {
        text: "La web es tuya",
        detail: "Dominio y archivos a tu nombre.",
        tone: "lime",
        image: { src: "/img/badge-key.webp", width: 438, height: 471 },
      },
      {
        text: "Te respondemos nosotros",
        detail: "Sin bots ni intermediarios.",
        tone: "violet",
        image: { src: "/img/badge-speech-bubble.webp", width: 443, height: 419 },
      },
    ],
  },
} as const;

export type FanCard = (typeof hero.fan.cards)[number];
