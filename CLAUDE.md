# Web de XXXX — instrucciones para Claude

Sitio de una agencia que hace **páginas web y tiendas online a medida** para clientes de todo el país. Lo construimos con Next.js a partir del diseño "XXXX — bosquejo v31". Este archivo y los de `docs/guardrails/` son las reglas del proyecto. Si un pedido choca con una regla, **avisá y preguntá antes de hacerlo**; no la rompas en silencio.

@docs/PLAN.md
@docs/guardrails/seguridad.md
@docs/guardrails/diseno.md
@docs/guardrails/textos.md
@docs/guardrails/seo.md
@docs/guardrails/codigo.md

## Cómo trabajar acá

**Primero la seguridad.** Las reglas de `seguridad.md` y los "Prohibido sin preguntar" de abajo no se negocian. Las fases y los pasos de `docs/PLAN.md` son la guía para avanzar ordenados: se siguen, pero con criterio.

1. **Ubicate en la fase.** Al empezar, leé `docs/state.json` (el grafo de fases). Las fases son estrictas: solo se tocan los archivos de la fase en curso. Si el pedido es de otra fase, va al `backlog` o necesita una excepción aprobada por una persona (ver `docs/PLAN.md`).
2. **Seguí los pasos de `docs/PLAN.md`** (ubicar, planear, rama, construir, verificar, revisar y entregar). El plan necesita OK cuando el cambio es mediano o sensible; los arreglos chicos pueden ir directo, pero siempre se verifican y entran por PR.
3. **Un cambio por vez.** Una sección, una página o un arreglo por pedido. Nada de "ya que estaba, mejoré…".
4. **El diseño manda.** El bosquejo v31 es la referencia visual. No inventes estilos, colores, tipografías, sombras ni animaciones que no estén ahí o en `diseno.md`.
5. **Reusar antes que crear.** Antes de hacer un componente nuevo, buscá en `src/components/` si ya existe uno parecido y extendelo.
6. Si no sabés algo (un texto, un precio, un dato), dejá `[valor]` o `[texto]` y avisá. **Nunca inventes datos, clientes, opiniones ni números.**

El plugin del repo (`plugins/guia-web`) se activa solo al abrir el proyecto en Claude Code:
- Al empezar, cuenta en qué fase está el proyecto.
- Bloquea las acciones inseguras.
- Carga la guía que corresponda según el pedido.

Skills: `tarea` (se usa sola en cualquier pedido de desarrollo), `/guia-web:revisar <sección>` (auditoría sin cambios) y `/guia-web:cerrar-fase`.

## Comandos

```bash
npm run dev        # servidor local
npm run check      # lint + tipos + formato (correr siempre antes de terminar)
npm run test       # pruebas (Vitest)
npm run test:e2e   # recorrido en navegador (Playwright), escritorio y celular
npm run build      # build de producción; tiene que pasar sin errores ni warnings nuevos
```

## Terminado = todo esto

- `npm run check` y `npm run build` pasan.
- Lo miraste en **escritorio (1440 px) y celular (390 px)**: sin scroll horizontal, sin textos cortados, nada tapado.
- Cumple el checklist de `diseno.md` y, si es una página, el de `seo.md`.
- Funciona con teclado (Tab llega a todo, se ve el foco) y con animaciones reducidas.
- Contaste en 2 o 3 líneas qué cambió y qué quedó pendiente.

## Prohibido sin preguntar

- Agregar dependencias nuevas (librerías de UI, animación, estado, íconos, etc.).
- Cambiar rutas o direcciones ya publicadas.
- Tocar `.env*`, claves, configuración de deploy o de dominio.
- Borrar archivos, hacer `git push --force` o reescribir historial.
- Cambiar la paleta, las tipografías o el tono de los textos.

## Contexto que siempre aplica

- Clari no aparece en el sitio: ni nombre ni fotos. Se la menciona solo como "el equipo de diseño".
- No se muestran marcas ni logos de clientes. Los trabajos se describen por rubro.
- La primera charla es sin cargo. Los precios van como `[valor]` hasta que se definan.
- No atamos el sitio a una ciudad: trabajamos con todo el país, por videollamada.
- El nombre de la agencia todavía es "XXXX": usalo siempre desde `src/config/site.ts`, nunca escrito a mano.
