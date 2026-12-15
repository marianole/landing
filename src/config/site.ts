/**
 * Agency details. The agency and the mascot are both called Cuddie: always use the name from here.
 * Values in square brackets are still to be defined.
 */
export const site = {
  name: "Cuddie",
  domain: "[dominio]",
  email: "[hola@xxxx.com.ar]",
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
