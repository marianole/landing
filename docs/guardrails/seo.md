# SEO

Resumen operativo del documento "SEO desde la base" (claude.ai/artifact/R32ACLCBfgbwvjsAMev6cT). Si algo no coincide, manda el documento: avisá la diferencia.

## Reglas de construcción

- **Google recibe el HTML ya armado.** Las páginas se generan estáticas o en el servidor, con Server Components. El texto de una página nunca depende de que corra JavaScript.
- `"use client"` solo en lo que necesita interacción: la agenda, el menú del celular, el acordeón si hace falta y la palabra que cambia. Esa palabra cambia solo lo que se ve; el H1 está completo en el HTML ("Hacemos la web de tu negocio").
- **Un solo H1 por página.** Las secciones van con H2, sin saltear niveles.
- Las direcciones son cortas, en castellano, sin tildes ni mayúsculas, y **no cambian después de publicar**. Si una cambia, se hace una redirección 301.
- No se ata ninguna página a una ciudad.

## Cada página tiene

- [ ] `title` propio de hasta unos 60 caracteres, con el formato `[Qué] · [Nombre Agencia]`, desde `generateMetadata` o `metadata`.
- [ ] `description` propia de hasta unos 155 caracteres.
- [ ] URL canónica (`alternates.canonical`).
- [ ] Imagen para compartir (Open Graph) de 1200 × 630.
- [ ] Un solo H1, y la búsqueda principal dicha con naturalidad en el primer párrafo.
- [ ] Enlaces internos a dos páginas relacionadas y a Contacto.
- [ ] Entrada en `sitemap.ts`.

## Datos estructurados (JSON-LD)

- `Organization` en la portada: nombre, logo, web y redes.
- `BreadcrumbList` en las páginas internas.
- No usar `LocalBusiness`, porque exige una dirección física, ni `FAQPage`, porque Google dejó de mostrar ese resultado en mayo de 2026. Las preguntas frecuentes van igual, como texto para quien lee.
- Antes de cerrar la fase, cada página se valida en la prueba de resultados enriquecidos de Google.

## Velocidad (Core Web Vitals, en celular)

- LCP de 2,5 s o menos, INP de menos de 200 ms y CLS de menos de 0,1.
- La imagen principal del hero lleva `priority`; las demás cargan diferidas.
- Se reserva el lugar de todo lo que carga o cambia: imágenes, la palabra animada y la agenda.
- Las tipografías son locales con `next/font`, en pocas variantes y con `display: swap`.
- No se suman scripts de terceros sin preguntar. La analítica carga después de la interacción o con `next/script` en modo `lazyOnload`.

## Páginas previstas

| Página | Dirección | Cuándo |
|---|---|---|
| Portada | `/` | Fase 3 |
| Contacto | `/contacto` | Fase 5 |
| Servicio con más búsquedas | `/servicios/tienda-online` | Fase 5, si el Planificador lo confirma |
| Segundo servicio | `/servicios/pagina-web-profesional` | Fase 5, si el Planificador lo confirma |
| Rubro | `/rubros/pagina-web-para-psicologos` | Fase 5 |
| Notas | `/notas/...` | De a una, después del lanzamiento |

No se crean páginas casi iguales ni con poco contenido: le restan al sitio.

## Plantilla de página de servicio

Título en Google → descripción → H1 → primer párrafo (qué es y para quién) → qué incluye (de 4 a 6 puntos) → cómo trabajamos → un trabajo de ejemplo por rubro → de 4 a 6 preguntas frecuentes → "Agendá una charla sin cargo" → enlaces a dos servicios y a una nota.
