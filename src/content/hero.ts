import { site } from "@/config/site";
import { portada } from "./portada";

/** Textos del Hero (sección #inicio). El título sale de la portada. */
export const hero = {
  titulo: portada.titulo,
  /** La última frase es la del título: con ella arranca y termina cada vuelta. */
  frases: ["tu consultorio.", "tu tienda.", "tu marca.", "tu idea.", `${portada.titulo.final}.`],
  presentacion: "Hacemos tu página web a medida, para que más gente te encuentre y te escriba.",
  botones: [
    { href: "#conocenos", texto: portada.secciones.conocenos, icono: "abajo" },
    { href: "#contacto", texto: "Contanos qué necesitás", icono: "derecha" },
  ],
  mascota: {
    alt: "[nombre de la mascota], nuestro peluche con bufanda, saludando",
    saludo: `¡Holaaa, soy ${site.nombre}!`,
  },
} as const;
