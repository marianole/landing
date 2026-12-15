import { site } from "@/config/site";
import { home } from "./home";

/** About section copy. The agency name comes from the site config. */
export const about = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: home.sections.about,
  title: { stitched: "Somos", rest: `${site.name}.` },
  subtitle: {
    start: "Del otro lado hay",
    highlight: "personas",
    end: "no una plantilla.",
  },
  lead: "Te escuchamos, te explicamos todo en simple y armamos tu web con vos, con fechas claras desde el principio.",
  /** The story on the right: one scene at a time. */
  scenes: [
    {
      title: "Te escuchamos",
      text: "Sin apuro y sin palabras raras.",
      image: { src: "/img/mascot-video-call.webp", width: 613, height: 640 },
    },
    {
      title: "Trabajamos en equipo",
      text: "Diseño y desarrollo, de la mano.",
      image: { src: "/img/mascot-taking-notes.webp", width: 534, height: 640 },
    },
    {
      title: "Lo armamos con vos",
      text: "Ves cada avance antes de seguir.",
      image: { src: "/img/mascot-at-desk.webp", width: 640, height: 455 },
    },
  ],
  /** Accessible name of each dot that picks a scene. */
  sceneLabel: (number: number, title: string) => `Ver escena ${number}: ${title}`,
} as const;

export type AboutScene = (typeof about.scenes)[number];
