import { portada } from "./portada";

const { secciones } = portada;

/** Textos del encabezado. Los nombres de las secciones salen de la portada. */
export const cabecera = {
  navegacion: portada.navegacion,
  inicio: { href: "#inicio", etiqueta: "Ir al inicio" },
  enlaces: [
    { href: "#conocenos", texto: secciones.conocenos },
    { href: "#servicios", texto: secciones.servicios },
    { href: "#contacto", texto: secciones.contacto },
    { href: "#preguntas", texto: secciones.preguntas },
  ],
  boton: { href: "#contacto", texto: "Agendá una charla" },
} as const;
