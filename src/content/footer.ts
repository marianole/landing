import { home } from "./home";

const { sections } = home;

/** Footer copy, as in the design "wowi-web" (27/12/2026). Section names come from the home page. */
export const footer = {
  home: { href: "#inicio", label: "Ir al inicio" },
  /**
   * The design says "Diseñamos y programamos páginas web a medida."; textos.md doesn't allow
   * "programamos", so the team approved this line instead (30/12/2026).
   */
  tagline: "Hacemos páginas web y tiendas online a medida.",
  navigation: "Secciones",
  links: [
    { href: "#servicios", text: sections.services },
    { href: "#experiencia", text: sections.experience },
    { href: "#preguntas", text: sections.faq },
    { href: "#contacto", text: sections.contact },
  ],
} as const;
