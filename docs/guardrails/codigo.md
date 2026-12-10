# Código

## Tecnología

- **Next.js** en su última versión estable, con App Router, **TypeScript** en modo `strict` y React.
- **Sin Redux.** El estado global de este sitio es mínimo. La única parte de web app es la agenda, y su estado vive en ese componente (`useReducer`). Si la agenda crece y necesita compartir estado entre pantallas, se evalúa **Zustand**, con aprobación. Los datos del servidor (horarios libres) se piden a la API propia; no se copian en un store global.
- **CSS Modules** más las variables de `src/styles/tokens.css`. Nada de Tailwind ni librerías de componentes: el diseño es propio y tiene que verse igual al bosquejo.
- Validación con **Zod**, con el mismo esquema en el formulario y en la API.
- Pruebas con **Vitest** (lógica) y **Playwright** (navegador, más axe para accesibilidad).
- Hosting en **Vercel** (a confirmar).

## Estructura

```
src/
  app/                 rutas (page.tsx, layout.tsx, sitemap.ts, robots.ts, api/)
  components/
    ui/                piezas del sistema de diseño (Boton, Tarjeta, Seccion…)
    secciones/         secciones de la portada (Hero, Servicios, Experiencia…)
    agenda/            la agenda (el único lugar con estado complejo)
  content/             textos de cada sección y página
  config/site.ts       nombre, dominio, contacto, redes
  lib/                 utilidades y esquemas Zod
  styles/              tokens.css, globals.css
  fonts/               Hilo (woff) y Barlow
public/img/            fieltro, mascota y fotos en WebP o AVIF
tests/                 e2e de Playwright
```

## Reglas

- Los componentes son Server Components por defecto. `"use client"` solo donde hay interacción, lo más abajo posible en el árbol.
- Un componente por archivo, con nombre en PascalCase y en castellano, igual que la sección del diseño.
- Sin `any`, sin `@ts-ignore` y sin desactivar reglas de ESLint. Si algo no tipa, se arregla.
- Nada de lógica ni texto duplicados: si se repite dos veces, se extrae.
- Los secretos solo van en variables de entorno (`.env.local`, que no se sube). Las que usa el navegador empiezan con `NEXT_PUBLIC_` y nunca llevan claves.
- Los datos personales de la agenda no se guardan en logs ni viajan en la URL.
- No se agregan dependencias sin aprobación (ver `CLAUDE.md`).

## Git

- Ramas cortas y descriptivas (ej. `hero-mascota`), que salen de `main`.
- Commits en castellano y en presente: `agrega sección Experiencia`, `corrige foco del botón`.
- Un PR por cambio, con la plantilla completa. El CI tiene que pasar. El merge lo hace una persona.
- **Sin duplicados:** todo PR va contra `main`, nunca contra otra rama. Antes de crear una rama, actualizá `main` (`git fetch`) y salí de `origin/main`. Si un cambio necesita otro que todavía no está en `main`, se espera a que ese entre; no se encadenan PRs.
- Después del merge, la rama se borra para que no queden copias viejas.
