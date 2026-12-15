import { home } from "./home";

/** Services section copy on the home page. */
export const services = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: home.sections.services,
  /**
   * The title comes in word by word, all in lime, with "marca" stitched.
   * Approved exception to textos.md: the title says "tu marca" as in sketch v31.
   */
  title: {
    words: ["Qué", "podemos", "hacer", "por"],
    highlight: { start: "tu", stitched: "marca", end: "." },
  },
  lead: "Elegí por dónde empezar. En la primera charla vemos juntos qué te conviene.",
  cards: [
    {
      tone: "white",
      title: { start: "Tu web", highlight: "desde cero" },
      text: {
        before: "Para ",
        underline: "mostrar lo que hacés",
        after:
          ", contar tus servicios o vender online. Una sola página o un sitio completo, con tienda si la necesitás.",
      },
      image: {
        src: "/img/felt-easel.webp",
        width: 599,
        height: 640,
        alt: "Un atril de fieltro con una página web",
      },
      button: { href: "#contacto", text: "Quiero mi web" },
    },
    {
      tone: "lime",
      title: { start: "Renovamos", highlight: "la que ya tenés" },
      text: {
        before: "",
        underline: "Si tu web quedó vieja",
        after:
          ", se ve mal en el celular o simplemente querés cambiarla, la ponemos al día sin perder lo que ya tenés.",
      },
      image: {
        src: "/img/felt-folder.webp",
        width: 469,
        height: 365,
        alt: "Una carpeta de tela vieja y remendada al lado de una nueva y prolija",
      },
      button: { href: "#contacto", text: "Quiero renovarla" },
    },
    {
      tone: "white",
      title: { start: "La cuidamos", highlight: "con vos" },
      text: {
        before:
          "Actualizaciones [frecuencia], nuevos servicios o productos y copias de seguridad. ",
        underline: "Nos ocupamos todos los meses",
        after: " para que no tengas que pensar en eso.",
      },
      image: {
        src: "/img/felt-toolbox.webp",
        width: 420,
        height: 383,
        alt: "Una caja de herramientas tejida y una llave",
      },
      button: { href: "#contacto", text: "Quiero que la cuiden" },
    },
  ],
} as const;

export type ServiceCard = (typeof services.cards)[number];
