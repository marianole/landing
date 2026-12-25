/**
 * Agency details. The agency and the mascot are both called Wowi: always use the name from here.
 * Values in square brackets are still to be defined.
 */
export const site = {
  name: "Wowi",
  domain: "[dominio]",
  email: "hola@wowi.com.ar",
  /** WhatsApp number with country and area code (digits only once defined). */
  whatsapp: "5491127770564",
  /** The same WhatsApp number, formatted for people to read (for example, in the meeting invite). */
  whatsappDisplay: "+54 9 11 2777-0564",
  social: {
    instagram: "[@xxxx]",
  },
  description:
    "Hacemos páginas web y tiendas online a medida para negocios de todo el país, por videollamada.",
} as const;

/** Base URL of the site. If the domain is not a valid URL yet, falls back to localhost. */
export function siteUrl(): URL {
  try {
    const url = new URL(site.domain);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    // The domain is still a placeholder: use the local address.
  }
  return new URL("http://localhost:3000");
}

/** WhatsApp chat link, or null while the number is still a placeholder. */
export function whatsappUrl(): string | null {
  const digits = site.whatsapp.replace(/\D/g, "");
  return digits.length >= 8 && !site.whatsapp.includes("[") ? `https://wa.me/${digits}` : null;
}

/** Email link, or null while the address is still a placeholder. */
export function emailUrl(): string | null {
  return /^[^\s@[\]]+@[^\s@[\]]+\.[^\s@[\]]+$/.test(site.email) ? `mailto:${site.email}` : null;
}

/** Instagram profile link, or null while the handle is still a placeholder. */
export function instagramUrl(): string | null {
  const match = /^@?([A-Za-z0-9._]{1,30})$/.exec(site.social.instagram);
  return match ? `https://www.instagram.com/${match[1]}/` : null;
}
