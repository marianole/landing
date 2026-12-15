import { home } from "./home";

const { sections } = home;

/** Header copy. Section names come from the home page. */
export const header = {
  navigation: home.navigation,
  home: { href: "#inicio", label: "Ir al inicio" },
  links: [
    { href: "#conocenos", text: sections.about },
    { href: "#servicios", text: sections.services },
    { href: "#contacto", text: sections.contact },
    { href: "#preguntas", text: sections.faq },
  ],
  button: { href: "#contacto", text: "Agendá una charla" },
} as const;
