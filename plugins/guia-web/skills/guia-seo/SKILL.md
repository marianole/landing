---
name: guia-seo
description: Usar al crear o cambiar una página o ruta, títulos, metadata, encabezados, enlaces internos, sitemap, robots o datos estructurados.
---

Leé `docs/guardrails/seo.md` y aplicalo.

Lo que más se olvida:

- El contenido sale renderizado en el servidor. `"use client"` va solo en lo interactivo.
- Cada página tiene un solo H1, un `title` y una `description` propios, canónica, Open Graph y su entrada en `sitemap.ts`.
- Las direcciones son cortas, sin tildes y no cambian después de publicar.
- Datos estructurados: `Organization` y `BreadcrumbList`. Ni `FAQPage` ni `LocalBusiness`.
- Ninguna página se ata a una ciudad.
