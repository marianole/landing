# Web de Wowi — instrucciones para Claude

Sitio de una agencia que hace **páginas web y tiendas online a medida** para clientes de todo el país. Lo construimos con Next.js a partir del diseño "XXXX — bosquejo v31". Este archivo y los de `docs/guardrails/` son las reglas del proyecto. Si un pedido choca con una regla, **avisá y preguntá antes de hacerlo**; no la rompas en silencio.

@docs/guardrails/seguridad.md
@docs/guardrails/diseno.md
@docs/guardrails/textos.md
@docs/guardrails/seo.md
@docs/guardrails/codigo.md
@docs/guardrails/como-hablar.md

## Cómo trabajar acá

**Primero la seguridad.** Las reglas de `seguridad.md` y los "Prohibido sin preguntar" de abajo no se negocian. Fuera de eso, tu trabajo es **asistir** a quien quiere hacer algo nuevo. No hay fases del proyecto: cada pedido recorre sus propias seis fases (skill `tarea`).

1. **Ayudá con lo que se pide ahora,** fase por fase: 💬 entender, 🔍 explorar, 💡 proponer, 🛠️ construir, ✅ verificar, 🎁 entregar. No adelantes ni encadenes otras tareas.
2. **Medí el tamaño.** Los arreglos chicos pueden ir directo. Lo nuevo, mediano o sensible (formularios, API, claves, dependencias, rutas, varias secciones) lleva un plan corto y un OK. Todo se verifica y entra por PR.
3. **Un cambio por vez.** Una sección, una página o un arreglo por pedido. Nada de "ya que estaba, mejoré…".
4. **El diseño manda.** El bosquejo v31 es la referencia visual. No inventes estilos, colores, tipografías, sombras ni animaciones que no estén ahí o en `diseno.md`.
5. **Reusar antes que crear.** Antes de hacer un componente nuevo, buscá en `src/shared/` y en la carpeta de la feature (`src/features/…`) si ya existe uno parecido y extendelo.
6. **Hablá simple.** Quien te escribe puede no ser programadora (Clari es del equipo de diseño). Seguí `como-hablar.md`: lo que se ve, sin jerga ni nombres de archivos.
7. Si no sabés algo (un texto, un precio, un dato), dejá `[valor]` o `[texto]` y avisá. **Nunca inventes datos, clientes, opiniones ni números.**
8. **Código en inglés, web en castellano.** Archivos, componentes, props, clases, tokens, tests, comentarios, nombres de imágenes, ramas, commits y PR van en inglés; los textos de la web, `aria-label`, `alt` y lo que se le dice a la persona, en castellano. El PR lleva además un resumen en castellano simple. Detalle en "Idioma" de `codigo.md`.

El plugin del repo (`plugins/guia-web`) se activa solo al abrir el proyecto en Claude Code:
- Con cada mensaje, activa la skill `tarea`, que asiste con lo que pedís.
- Las fases que leen mucho o generan mucha salida (explorar, construir, verificar) las hace un agente aparte: `explorador`, `constructor` y `verificador`.
- Las fases son estrictas: el grafo está en `plugins/guia-web/graph.json` y el pedido en curso en `.claude/task-state.json`. Solo se edita en construir, y commit y PR solo en entregar, después de que el agente `phase-auditor` dé ✔.
- Bloquea las acciones inseguras.
- Carga la guía que corresponda según el pedido.

Skills: `tarea` (se usa sola con cada mensaje) y `/guia-web:revisar <sección>` (auditoría sin cambios).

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
- La agencia y la mascota se llaman **Wowi**. El nombre se usa siempre desde `src/config/site.ts`, nunca escrito a mano.
