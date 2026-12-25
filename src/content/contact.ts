import { site } from "@/config/site";
import { home } from "./home";
import type { SectionTitleText } from "./types";

/** A slot as people read it: "lunes", 5, "enero", "10:00". */
export type SlotWords = { weekday: string; day: number; month: string; time: string };

/** Contact section copy on the home page ("Contacto"), as in the design file "mascota 3". */
export const contact = {
  /** Section name for screen readers. */
  label: home.sections.contact,
  /** Giant background word (decorative, not read aloud; shown in uppercase). */
  background: "Hablemos",
  /** The title: `highlight` goes in Hilo Bold violet. */
  title: { start: "Contanos", highlight: "tu idea." } satisfies SectionTitleText,
  lead: "Una charla sin cargo para orientarte. Te respondemos nosotros.",
  meta: "30 minutos por videollamada",
  /** What the first talk covers. The icons are decorative. */
  rows: [
    {
      title: "Qué tipo de web te conviene",
      text: "Página web o tienda online.",
      image: { src: "/img/felt-browser-window.webp", width: 455, height: 407 },
    },
    {
      title: "Plazos y un valor de referencia",
      text: "Fechas reales para que planifiques.",
      image: { src: "/img/badge-check-seal.webp", width: 470, height: 472 },
    },
    {
      title: "Ideas para tu marca",
      text: "Te las llevás aunque no avances.",
      image: { src: "/img/felt-light-bulb.webp", width: 326, height: 469 },
    },
  ],
  booking: {
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    /** Weekday initials, Monday first. */
    weekdays: ["L", "M", "M", "J", "V", "S", "D"],
    months: [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre",
    ],
    /** Sunday first, as Date.getDay() counts them. */
    weekdayNames: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
    monthTitle: (month: string, year: number) =>
      `${month.charAt(0).toUpperCase()}${month.slice(1)} de ${year}`,
    /** Name of each day button for screen readers. */
    dayLabel: ({ weekday, day, month }: Omit<SlotWords, "time">) => `${weekday} ${day} de ${month}`,
    loading: "Cargando horarios.",
    changeDay: "‹ Cambiar día",
    timesTitle: ({ weekday, day, month }: Omit<SlotWords, "time">) =>
      `Horarios del ${weekday}, ${day} de ${month}`,
    continue: "Continuar",
    changeTime: "‹ Cambiar horario",
    summary: ({ weekday, day, month, time }: SlotWords) =>
      `Charla por videollamada · ${weekday} ${day} de ${month}, ${time} h`,
    fields: {
      name: { label: "Nombre y apellido", placeholder: "" },
      whatsapp: { label: "WhatsApp", placeholder: "11 2345 6789" },
      email: { label: "Email", placeholder: "tu@mail.com" },
      idea: { label: "¿Qué tenés en mente?", placeholder: "Opcional" },
    },
    /** Hidden anti-spam field: people never see it. */
    honeypot: "No completes este campo",
    privacy: "[texto de privacidad]",
    submit: "Agendar reunión",
    sending: "Agendando…",
    done: {
      title: "¡Listo!",
      text: ({ weekday, day, month, time }: SlotWords) =>
        `Te esperamos el ${weekday} ${day} de ${month} a las ${time} por videollamada. Te mandamos la invitación por email.`,
      again: "Cambiar día u horario",
      mascot: {
        src: "/img/mascot-celebrating.webp",
        width: 643,
        height: 709,
        alt: "La mascota festejando",
      },
    },
    /** When the free times can't load: a short message and a button to ask again. */
    loadError: "No pudimos cargar los horarios. Probá de nuevo en un rato.",
    retry: "Reintentar",
    /** Without JavaScript the calendar can't work: it points to "¿Preferís escribirnos?". */
    noScript: "Para reservar desde acá, probá con otro navegador o escribinos.",
    errors: {
      time: "Elegí un horario.",
      nameEmpty: "Completá tu nombre.",
      nameShort: "Escribí tu nombre y apellido.",
      nameLong: "Tu nombre es muy largo: usá hasta 80 letras.",
      nameLink: "Escribí solo tu nombre, sin links.",
      whatsappEmpty: "Completá tu WhatsApp.",
      whatsapp: "Revisá tu WhatsApp: usá solo números, con el código de área.",
      emailEmpty: "Completá tu email, así te mandamos la invitación.",
      emailAt: "Al email le falta la @",
      email: "Revisá tu email: tiene que quedar como tu@mail.com.",
      ideaLong: "Contanos tu idea en menos de 500 letras.",
      ideaLink: "Sacá los links del mensaje. Nos los pasás en la charla.",
      slot: "Ese horario ya no está disponible. Elegí otro.",
      taken: "Ese horario se acaba de ocupar. Elegí otro.",
      tooMany: "Hiciste muchos pedidos seguidos. Probá de nuevo en unos minutos.",
      robot: "No pudimos confirmar que no sos un robot. Probá de nuevo.",
      failed: "No pudimos agendar la charla. Probá de nuevo en un rato.",
    },
  },
  write: {
    title: "¿Preferís escribirnos?",
    whatsapp: "WhatsApp",
  },
  /**
   * The event created in the agency's Google Calendar, and the invite the person gets.
   * The description is plain text: its paragraphs are joined with a blank line.
   */
  calendarEvent: {
    summary: (name: string) => `Charla con ${site.name} · ${name}`,
    greeting: (name: string) => `¡Hola, ${name}! Qué bueno que agendaste esta charla.`,
    about: (minutes: number) =>
      `Vamos a charlar unos ${minutes} minutos por videollamada sobre tu web. Es sin cargo y no hace falta preparar nada: con que nos cuentes tu idea alcanza.`,
    join: "Para entrar, tocá el link de Google Meet de esta invitación.",
    reschedule: (agencyWhatsapp: string) =>
      `Si te surge algo y no llegás, escribinos por WhatsApp al ${agencyWhatsapp} y buscamos otro horario.`,
    detailsTitle: "Lo que nos contaste",
    whatsapp: "WhatsApp",
    idea: "Lo que tenés en mente",
  },
} as const;

export type ContactRow = (typeof contact.rows)[number];
