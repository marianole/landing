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
    alt: "[nombre de la mascota], nuestro peluche con bufanda, saludando",
    greeting: `¡Holaaa, soy ${site.name}!`,
  },
  /** Badges orbiting the mascot. Their images are decorative. */
  orbit: {
    label: "Modalidad de trabajo",
    badges: [
      { text: "100% online", image: { src: "/img/badge-cloud.webp", width: 494, height: 349 } },
      {
        text: "Por videollamada",
        image: { src: "/img/badge-phone.webp", width: 322, height: 467 },
      },
      {
        text: "Clientes de todo el país",
        image: { src: "/img/badge-compass.webp", width: 429, height: 473 },
      },
      {
        text: "Fechas por escrito",
        image: { src: "/img/badge-check-seal.webp", width: 470, height: 472 },
      },
      {
        text: "Revisiones incluidas",
        image: { src: "/img/badge-pen.webp", width: 421, height: 444 },
      },
      {
        text: "La web es tuya",
        image: { src: "/img/badge-key.webp", width: 438, height: 471 },
      },
      {
        text: "Te respondemos nosotros",
        image: { src: "/img/badge-speech-bubble.webp", width: 443, height: 419 },
      },
    ],
    pause: {
      pause: { text: "Pausar", label: "Pausar el giro de las etiquetas" },
      resume: { text: "Reanudar", label: "Reanudar el giro de las etiquetas" },
    },
  },
} as const;

export type OrbitBadge = (typeof hero.orbit.badges)[number];
export type OrbitPauseCopy = typeof hero.orbit.pause;
