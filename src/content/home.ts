/** Home page copy. For now, the main title and the name of each section. */
export const home = {
  /** The main title, in two parts: `end` is what the rotating word replaces. */
  title: { start: "Hacemos la web de", end: "tu negocio" },
  sections: {
    home: "Inicio",
    about: "Conocenos",
    services: "Servicios",
    process: "Así arranca tu proyecto",
    experience: "Experiencia",
    reviews: "Opiniones",
    faq: "Preguntas frecuentes",
    contact: "Contacto",
  },
  navigation: "Principal",
} as const;
