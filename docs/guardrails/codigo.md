# Código

## Tecnología

- **Next.js** en su última versión estable, con App Router, **TypeScript** en modo `strict` y React.
- **Sin Redux.** El estado global de este sitio es mínimo. La única parte de web app es la agenda, y su estado vive en ese componente (`useReducer`). Si la agenda crece y necesita compartir estado entre pantallas, se evalúa **Zustand**, con aprobación. Los datos del servidor (horarios libres) se piden a la API propia; no se copian en un store global.
- **CSS Modules** más las variables de `src/styles/tokens.css`. Nada de Tailwind ni librerías de componentes: el diseño es propio y tiene que verse igual al bosquejo.
- Validación con **Zod**, con el mismo esquema en el formulario y en la API.
- Pruebas con **Vitest** (lógica) y **Playwright** (navegador, más axe para accesibilidad).
- Hosting en **Cloudflare Workers**, con el adaptador **OpenNext** (`@opennextjs/cloudflare`) y `wrangler` (decidido el 16/12/2026). Publica GitHub Actions (job `deploy` de `ci.yml`) en cada push a `main`, solo si pasa `ci`, y crea un Release `vAAAA.MM.DD.N`. Cómo se configura y dónde van las claves: `docs/publicar-en-cloudflare.md`. El código de servidor corre en el runtime de Workers (con `nodejs_compat`): nada de `export const runtime = "edge"`, ni de escribir archivos en disco, ni de estado en memoria que tenga que compartirse entre pedidos.

## Estructura

```
src/
  app/                 rutas (page.tsx, layout.tsx, sitemap.ts, robots.ts, api/); arma la página con las features
  features/            una carpeta por sección o parte del sitio, con sus piezas, estilos y pruebas
    hero/ about/ services/ process/ team/ reviews/ faq/ contact/
    layout/            Header y Footer
    booking/           la agenda (el único lugar con estado complejo)
      components/      BookingCard, Turnstile
      lib/             esquemas Zod, horarios, respuestas (lo que usan el navegador y el servidor)
      server/          Google Calendar, Turnstile y límite de pedidos (solo servidor)
  shared/              lo que usan dos o más features
    ui/                piezas del sistema de diseño (Button, Section, SectionTitle, RevealOnView…)
    hooks/             hooks de React (usePrefersReducedMotion, useInView)
    lib/               utilidades sin React (cx…)
  content/             textos de cada sección y página (home.ts, services.ts…)
  config/site.ts       nombre, dominio, contacto, redes
  styles/              tokens.css, globals.css
  fonts/               Hilo (woff) y Barlow
public/img/            fieltro, mascota y fotos en WebP o AVIF (felt-easel.webp, mascot-waving.webp…)
tests/                 e2e de Playwright
```

## Arquitectura

El código se ordena por **features** (una por sección o parte del sitio) y una carpeta **shared** con lo que se repite. Las dependencias van en un solo sentido: `app` → `features` → `shared`.

- `app/` solo arma: importa las features y las combina. Si una sección necesita una pieza de otra (Contacto muestra la agenda), `app/page.tsx` se la pasa como `children` o como una prop con la pieza ya armada.
- Una feature **nunca** importa otra feature, ni nada de `app/`. Puede usar `shared/`, `content/`, `config/` y `styles/`.
- `shared/` no conoce el sitio: recibe los datos por props y nunca importa `@/content`, `@/features` ni `@/app`.
- Si algo se repite dos veces en features distintas, se lleva a `shared/`. Si lo usa una sola feature, se queda en esa feature.
- Entre carpetas se importa con el alias `@/`, no con `../`. Dentro de una misma carpeta vale `./`.
- ESLint hace cumplir estas reglas con `no-restricted-imports` (en `eslint.config.mjs`): si una importación cruza una frontera, `npm run check` falla.
- La agenda (`features/booking`) es el único lugar donde, si crece, se pueden sumar capas propias (dominio, aplicación, infraestructura). El resto del sitio no las necesita.

## Reglas

- Los componentes son Server Components por defecto. `"use client"` solo donde hay interacción, lo más abajo posible en el árbol.
- Un componente por archivo, con nombre en PascalCase y en inglés, que corresponda a la sección del diseño (Conocenos → `About`, Servicios → `Services`).
- Sin `any`, sin `@ts-ignore` y sin desactivar reglas de ESLint. Si algo no tipa, se arregla.
- Nada de lógica ni texto duplicados: si se repite dos veces, se extrae.
- Los secretos solo van en variables de entorno (`.env.local`, que no se sube). Las que usa el navegador empiezan con `NEXT_PUBLIC_` y nunca llevan claves.
- Los datos personales de la agenda no se guardan en logs ni viajan en la URL.
- No se agregan dependencias sin aprobación (ver `CLAUDE.md`).

## Idioma

- **En inglés:** todo el código (archivos, carpetas, componentes, props y sus valores, funciones, variables, tipos, clases de CSS, tokens, atributos `data-*`, tests y comentarios), los nombres de las imágenes (en kebab-case, sin tildes: `mascot-waving.webp`), las ramas, los commits y los PR (ver "Git").
- **En castellano:** los textos de la web (en `src/content/`), los `aria-label` y `alt`, las direcciones y anclas visibles (`/contacto`, `#servicios`) y todo lo que se le dice a la persona.
- Excepciones: nombres propios (las tipografías Hilo e Hilo Puntada, `--font-hilo`) y los nombres del asistente (`guia-web`, sus skills, agentes y fases), que quedan como están.

## Git

- Ramas cortas y descriptivas, en inglés (ej. `hero-mascot`), que salen de `main`.
- Commits en inglés, en imperativo y presente: `add About section`, `fix button focus`.
- Un PR por cambio, en inglés y con la plantilla completa, incluido el resumen en castellano simple para el equipo (sección "Resumen" de la plantilla). El CI tiene que pasar. El merge lo hace una persona.
- **Sin duplicados:** todo PR va contra `main`, nunca contra otra rama. Antes de crear una rama, actualizá `main` (`git fetch`) y salí de `origin/main`. Si un cambio necesita otro que todavía no está en `main`, se espera a que ese entre; no se encadenan PRs.
- Después del merge, la rama se borra para que no queden copias viejas.
