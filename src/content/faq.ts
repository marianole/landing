/** FAQ section copy on the home page ("Preguntas"). */
export const faq = {
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: "Preguntas",
  title: "Las dudas más frecuentes.",
  lead: "Si te queda alguna, ¡podés escribirnos!",
  /**
   * Mascot next to the questions (decorative). Temporary: an existing Cuddie pose until the
   * FAQ's own mascot is ready.
   */
  mascot: { src: "/img/mascot-waving.webp", width: 572, height: 640 },
  /** The questions, in order. All closed on load (with JavaScript). */
  items: [
    {
      question: "¿Cuánto tarda en estar lista mi web?",
      answer:
        "Depende de lo que necesites. En el presupuesto te pasamos las fechas de cada etapa, y empiezan a correr cuando tenemos tus textos y fotos.",
    },
    {
      question: "¿Cuánto cuesta?",
      answer:
        "Cada web se presupuesta según lo que necesites. En la primera charla, que es sin cargo, te damos un valor de referencia.",
    },
    {
      question: "¿El dominio y la web quedan a mi nombre?",
      answer:
        "Sí, siempre. El dominio y todos los archivos son tuyos. Si querés, nos encargamos nosotros de los trámites.",
    },
    {
      question: "¿Puedo pedir cambios?",
      answer:
        "Sí. Mientras la armamos, la ajustamos con vos. Después, si querés, sumás el plan mensual para cambios y actualizaciones.",
    },
    {
      question: "¿Qué pasa si todavía no tengo web?",
      answer:
        "Arrancamos de cero con vos. Ordenamos juntos lo que necesitás y armamos la web desde el principio.",
    },
    {
      question: "¿Qué necesitan de mí?",
      answer:
        "Que nos cuentes qué necesitás y nos pases tu logo, fotos y textos. Si te falta algo, te ayudamos a armarlo.",
    },
    {
      question: "¿Trabajan con gente de todo el país?",
      answer: "Sí. Hacemos todo por videollamada, así que no importa dónde estés.",
    },
  ],
} as const;

export type FaqItem = (typeof faq.items)[number];
