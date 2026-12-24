import { home } from "./home";
import type { SectionTitleText } from "./types";

/** Services section copy on the home page. */
export const services = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: home.sections.services,
  /**
   * The title comes in word by word, on one line on desktop; the highlight goes in lime.
   * Approved exception to textos.md: the title says "tu marca" as in sketch v31.
   */
  title: { start: "Qué podemos hacer por", highlight: "tu marca." } satisfies SectionTitleText,
  lead: "Elegí por dónde empezar. En la primera charla vemos juntos qué te conviene.",
  /** The button that turns each card around to show what it includes (approved exception (x)). */
  flip: {
    open: "Ver qué incluye",
    /** Only shows when reached with the keyboard on the back of the card. */
    close: "Volver al frente",
  },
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
      includes: [
        "Diseño a medida con tu marca",
        "Una página o un sitio con varias secciones",
        "Tienda online, si vendés",
        "Botón de WhatsApp y formulario de contacto",
        "Se ve bien en celular y computadora",
        "Lista para aparecer en Google",
      ],
    },
    {
      tone: "lime",
      title: { start: "Renovamos", highlight: "la que ya tenés" },
      text: {
        before: "",
        underline: "Si tu web quedó vieja",
        after: " o se ve mal en el celular, la ponemos al día sin perder lo que ya tenés.",
      },
      image: {
        src: "/img/felt-folder.webp",
        width: 469,
        height: 365,
        alt: "Una carpeta de tela vieja y remendada al lado de una nueva y prolija",
      },
      button: { href: "#contacto", text: "Quiero renovarla" },
      includes: [
        "Nuevo diseño, respetando tu marca",
        "Pasamos tus textos y fotos sin perder nada",
        "La adaptamos al celular",
        "Más rápida al cargar",
        "Ordenamos todo para que te escriban",
        "Mantenés tu dominio",
      ],
    },
    {
      tone: "white",
      title: { start: "La cuidamos", highlight: "con vos" },
      text: {
        before: "Actualizaciones, nuevos productos y respaldos. ",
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
      includes: [
        "Cambios de textos, fotos y precios",
        "Carga de productos nuevos",
        "Respaldos todos los meses",
        "Actualizaciones de seguridad",
        "Revisamos que todo funcione",
        "Te respondemos nosotros, sin bots",
      ],
    },
  ],
} as const;

export type ServiceCard = (typeof services.cards)[number];
