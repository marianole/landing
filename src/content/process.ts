import { site } from "@/config/site";
import type { SectionTitleText } from "./types";

/** Process section copy on the home page ("Así arranca tu proyecto"). */
export const projectProcess = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: "Proceso",
  /** The title: `highlight` goes in Hilo Bold, in violet. */
  title: { start: "Así arranca tu", highlight: "proyecto." } satisfies SectionTitleText,
  /** The steps, in order. One is always open; the first one on load. */
  steps: [
    { title: "Charlamos", text: "Nos contás qué hacés y qué necesitás. Sin compromiso." },
    {
      title: "Te presupuestamos",
      text: "Te pasamos por escrito qué incluye, cuánto cuesta y cuándo está.",
    },
    { title: "Diseñamos", text: "Te mostramos cómo se va a ver y la ajustamos con vos." },
    { title: "La armamos", text: "Cuando te gusta el diseño, la hacemos realidad." },
    {
      title: "Publicamos",
      text: "La subimos a internet con tu dominio, por ejemplo tumarca.com.ar.",
    },
    { title: "Te acompañamos", text: "Seguimos a mano para cambios y dudas." },
  ],
  /**
   * The phone next to the steps (decorative: hidden from screen readers). It shows one screen
   * per step, as in sketch v31. Square brackets mark felt objects we don't have yet.
   */
  phone: {
    call: {
      status: "Videollamada · 00:15",
      name: site.name,
      you: "Vos",
      question: "¿Qué te gustaría lograr con tu web?",
      answer: "¡Más consultas!",
      image: { src: "/img/mascot-video-call.webp", width: 772, height: 697 },
    },
    budget: {
      title: "Tu presupuesto",
      rows: [
        { item: "Diseño", price: "$ ——", when: "Semana 1–2" },
        { item: "Armado de la web", price: "$ ——", when: "Semana 2–3" },
        { item: "Publicación", price: "$ ——", when: "Fecha pactada" },
      ],
      total: { label: "Total", price: "$ ——" },
      note: "Fechas por escrito",
      image: { src: "/img/mascot-budgeting.webp", width: 511, height: 667 },
    },
    design: {
      image: { src: "/img/mascot-designing.webp", width: 783, height: 692 },
    },
    build: {
      status: "Probando en celu y compu…",
      image: { src: "/img/mascot-building.webp", width: 557, height: 675 },
    },
    publish: {
      address: "tumarca.com.ar",
      title: "¡Ya estás online!",
      image: { src: "/img/felt-rocket.webp", width: 355, height: 450 },
    },
    support: {
      title: "Soporte",
      question: "¿Pueden cambiar los precios?",
      answer: "¡Listo, ya están actualizados!",
      checks: ["Respaldo semanal", "Actualizaciones"],
      image: { src: "/img/felt-heart.webp", width: 384, height: 340 },
    },
  },
} as const;

export type ProcessStep = (typeof projectProcess.steps)[number];
