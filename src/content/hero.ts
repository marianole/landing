import { site } from "@/config/site";
import { home } from "./home";

/** Hero copy (section #inicio). The title comes from the home page. */
export const hero = {
  title: home.title,
  /** The last phrase is the title's own: every loop starts and ends with it. */
  phrases: ["tu consultorio.", "tu tienda.", "tu marca.", "tu idea.", `${home.title.end}.`],
  intro: "Hacemos tu página web a medida, para que más gente te encuentre y te escriba.",
  buttons: [
    { href: "#conocenos", text: home.sections.about, icon: "down" },
    { href: "#contacto", text: "Contanos qué necesitás", icon: "right" },
  ],
  mascot: {
    alt: "[nombre de la mascota], nuestro peluche con bufanda, saludando",
    greeting: `¡Holaaa, soy ${site.name}!`,
  },
} as const;
