import { site } from "@/config/site";
import { portada } from "./portada";

/** Textos de la sección Conocenos. El nombre de la agencia sale de la configuración. */
export const conocenos = {
  /** Palabra gigante de fondo (decorativa, no se lee; se muestra en mayúsculas). */
  fondo: portada.secciones.conocenos,
  titulo: { cosido: "Somos", resto: `${site.nombre}.` },
  subtitulo: {
    comienzo: "Del otro lado hay",
    destacado: "personas",
    final: "no una plantilla.",
  },
  bajada:
    "Te escuchamos, te explicamos todo en simple y armamos tu web con vos, con fechas claras desde el principio.",
  /** La historia de la derecha: una escena por vez. */
  escenas: [
    {
      titulo: "Te escuchamos",
      texto: "Sin apuro y sin palabras raras.",
      imagen: { src: "/img/mascota-videollamada.webp", ancho: 613, alto: 640 },
    },
    {
      titulo: "Trabajamos en equipo",
      texto: "Diseño y desarrollo, de la mano.",
      imagen: { src: "/img/mascota-anota.webp", ancho: 534, alto: 640 },
    },
    {
      titulo: "Lo armamos con vos",
      texto: "Ves cada avance antes de seguir.",
      imagen: { src: "/img/mascota-escritorio.webp", ancho: 640, alto: 455 },
    },
  ],
  /** Nombre de cada punto para elegir escena. */
  verEscena: (numero: number, titulo: string) => `Ver escena ${numero}: ${titulo}`,
} as const;

export type EscenaConocenos = (typeof conocenos.escenas)[number];
