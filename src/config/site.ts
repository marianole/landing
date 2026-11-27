/**
 * Datos de la agencia. El nombre todavía es provisorio: se usa siempre desde acá.
 * Los valores entre corchetes están pendientes de definir.
 */
export const site = {
  nombre: "XXXX",
  dominio: "[dominio]",
  email: "[hola@xxxx.com.ar]",
  redes: {
    instagram: "[@xxxx]",
  },
  descripcion:
    "Hacemos páginas web y tiendas online a medida para negocios de todo el país, por videollamada.",
} as const;

/** Dirección base del sitio. Si el dominio todavía no es una URL válida, usa la local. */
export function urlDelSitio(): URL {
  try {
    const url = new URL(site.dominio);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    // El dominio todavía es un marcador: se usa la dirección local.
  }
  return new URL("http://localhost:3000");
}
