import { portada } from "./portada";

/** Textos de la sección Servicios de la portada. */
export const servicios = {
  /** Palabra gigante de fondo (decorativa, no se lee; se muestra en mayúsculas). */
  fondo: portada.secciones.servicios,
  /**
   * El título entra palabra por palabra, todo en lima, con "marca" cosida.
   * Excepción aprobada a textos.md: el título dice "tu marca" como en el bosquejo v31.
   */
  titulo: {
    palabras: ["Qué", "podemos", "hacer", "por"],
    destacado: { comienzo: "tu", cosido: "marca", final: "." },
  },
  bajada: "Elegí por dónde empezar. En la primera charla vemos juntos qué te conviene.",
  tarjetas: [
    {
      tono: "blanco",
      titulo: { comienzo: "Tu web", resaltado: "desde cero" },
      texto: {
        antes: "Para ",
        subrayado: "mostrar lo que hacés",
        despues:
          ", contar tus servicios o vender online. Una sola página o un sitio completo, con tienda si la necesitás.",
      },
      imagen: {
        src: "/img/fieltro-atril.webp",
        ancho: 599,
        alto: 640,
        alt: "Un atril de fieltro con una página web",
      },
      boton: { href: "#contacto", texto: "Quiero mi web" },
    },
    {
      tono: "lima",
      titulo: { comienzo: "Renovamos", resaltado: "la que ya tenés" },
      texto: {
        antes: "",
        subrayado: "Si tu web quedó vieja",
        despues:
          ", se ve mal en el celular o simplemente querés cambiarla, la ponemos al día sin perder lo que ya tenés.",
      },
      imagen: {
        src: "/img/fieltro-carpeta.webp",
        ancho: 469,
        alto: 365,
        alt: "Una carpeta de tela vieja y remendada al lado de una nueva y prolija",
      },
      boton: { href: "#contacto", texto: "Quiero renovarla" },
    },
    {
      tono: "blanco",
      titulo: { comienzo: "La cuidamos", resaltado: "con vos" },
      texto: {
        antes: "Actualizaciones [frecuencia], nuevos servicios o productos y copias de seguridad. ",
        subrayado: "Nos ocupamos todos los meses",
        despues: " para que no tengas que pensar en eso.",
      },
      imagen: {
        src: "/img/fieltro-herramientas.webp",
        ancho: 420,
        alto: 383,
        alt: "Una caja de herramientas tejida y una llave",
      },
      boton: { href: "#contacto", texto: "Quiero que la cuiden" },
    },
  ],
} as const;

export type TarjetaServicio = (typeof servicios.tarjetas)[number];
