# Plan por fases

Una guía para avanzar ordenados y seguros: el proyecto va **por fases, en orden**, y cada pedido sigue los mismos pasos.

## El grafo de fases (`docs/state.json`)

El estado del proyecto vive en `docs/state.json`, que es la fuente de verdad. Cada fase es un nodo con:

- `status`: `locked` (bloqueada), `in_progress` (en curso) o `closed` (cerrada);
- `requires`: las fases de las que depende (las flechas del grafo);
- `paths`: los archivos que le pertenecen;
- `tasks` y `gates`: lo que hay que hacer y los chequeos para cerrarla (`auto`, con un comando, o `human`, con quién lo aprobó).

`docs/ESTADO.md` es la vista para leer, generada desde el JSON. No se edita a mano. Los ids de las fases son: `decisions` (0), `foundation` (1), `design-system` (2), `homepage` (3), `booking` (4), `seo-pages` (5), `launch` (6) y `post-launch` (7).

## Qué es fijo

- **Seguridad:** las reglas de `docs/guardrails/seguridad.md`, los permisos de `.claude/settings.json`, que todo entre por PR con el CI en verde y que el merge lo haga una persona.
- **Fases (estrictas):** solo se editan los archivos de una fase en curso, desde una rama `fase-N/…` de esa fase. Una fase arranca cuando todas las que `requires` están cerradas, y se cierra cuando sus tareas están hechas y sus compuertas en ✔. Lo controlan los hooks del plugin y el CI (`state.py validate`).
- **Excepciones:** si algo de otra fase no puede esperar, una persona lo aprueba y queda en `exceptions` con fase, archivos, motivo, quién y fecha. Lo que puede esperar va a `backlog`.
- Para cerrar una fase, `/guia-web:cerrar-fase` lanza el agente `phase-auditor`, que revisa todo con evidencia. Con el OK de una persona, la cierra y abre las fases siguientes.

Los pasos de cada tarea (abajo) siguen siendo la guía de cómo trabajar.

## Pasos de cada tarea

La skill `tarea` los guía y se activa sola. Los arreglos chicos (un texto, un margen, un error claro) pueden saltear el OK del plan. Lo que toca formularios, API, claves, dependencias, rutas o varias secciones **siempre** lleva plan aprobado.

| Paso | Qué se hace | Listo cuando… |
|---|---|---|
| 1. Ubicar | Leer `docs/state.json` y ver si el pedido es de la fase en curso | se sabe a qué fase pertenece |
| 2. Planear | Escribir qué cambia, en qué archivos y cómo se verifica | una persona responde OK (si es mediano o sensible) |
| 3. Rama | Crear `fase-N/descripcion-corta` desde `main` | la rama existe |
| 4. Construir | Hacer solo lo del plan | lo planeado está hecho, nada más |
| 5. Verificar | `npm run check`, `npm run test`, `npm run build`, `npm run test:e2e` | todo pasa en verde |
| 6. Revisar | Capturas en 1440 y 390 px, checklist de `diseno.md` (`seo.md` si es página, `seguridad.md` si toca datos, API o dependencias) | cada punto del checklist está cumplido |
| 7. Entregar | Commit, PR con la plantilla completa y `docs/state.json` actualizado | CI en verde; **el merge lo hace una persona** |

Claude nunca hace merge a `main` ni empuja directo a `main`.

---

## Fase 0 · Decisiones

Lo que hay que definir antes de escribir código. Lo deciden personas; Claude solo propone opciones.

- [ ] Hosting: **Vercel** (recomendado para Next.js) u otro.
- [ ] Backend de la agenda: dónde se guardan los turnos y cómo se avisa. Recomendado: Google Calendar del equipo con un aviso por email. La alternativa es una base de datos (Supabase o Postgres).
- [ ] Analítica: cuál se usa y qué cuenta como conversión (charla agendada y clic a WhatsApp).
- [ ] Nombre y dominio: pueden seguir como "XXXX" hasta la Fase 6, pero viven en un solo lugar (`src/config/site.ts`).

**Para cerrar:** cada decisión anotada en `docs/state.json` con fecha y quién la tomó (`state.py task decisions <tarea> --by … --decision …`).

## Fase 1 · Base técnica

- Next.js (App Router) con TypeScript estricto, ESLint, Prettier, Vitest y Playwright.
- `npm run check` (lint, tipos, formato) y CI en GitHub Actions (`.github/workflows/ci.yml`).
- Configuración del sitio: `src/config/site.ts` (nombre, dominio, WhatsApp, email, redes).
- Tipografías locales (Hilo Regular y Bold, Hilo Puntada y Barlow) con `next/font`.
- Colores y medidas como variables CSS en `src/styles/tokens.css`, copiados de `diseno.md`.
- Base de SEO: `metadata` en el layout, `sitemap.ts`, `robots.ts` y una página 404 propia.

**Para cerrar:** CI en verde en `main`. Una página vacía con fondo crema y un título en Hilo carga sin errores. PageSpeed en celular sobre el deploy de prueba da 90 o más en las cuatro categorías.

## Fase 2 · Sistema de diseño

Las piezas reutilizables, antes que las secciones: botón principal y secundario (con la flecha en lima), enlace, tarjeta, contenedor de sección, título gigante de fondo, la palabra destacada `.sub-marca`, campo de formulario, imagen de fieltro, mascota, acordeón de preguntas y botón de WhatsApp.

Todas se muestran juntas en `/dev/componentes`, una página que no se indexa y no existe en producción. Cada pieza aparece con todos sus estados: normal, hover, foco, deshabilitado y error si corresponde.

**Para cerrar:** Clari aprueba `/dev/componentes` comparándola con el bosquejo v31. Cero errores de accesibilidad (axe en Playwright). Ninguna pieza usa colores ni medidas fuera de los tokens.

## Fase 3 · Portada

Se construye **una sección por tarea**, en el orden del bosquejo v31:

1. Encabezado y navegación
2. Hero (título, palabra que cambia, botones, mascota)
3. Franja de beneficios (fechas por escrito, revisiones, la web es tuya, te respondemos nosotros)
4. Conocenos ("Somos XXXX")
5. Qué podemos hacer por tu marca (servicios)
6. Así arranca tu proyecto (proceso)
7. Experiencia (el equipo y Mariano, más las opiniones)
8. Preguntas frecuentes
9. Contacto (por ahora con la agenda visual pero sin conectar)
10. Pie de página

La referencia de cada sección está en `docs/referencia/bosquejo-v31/` (ver su README).

**Para cerrar cada sección:** se ve igual que en el bosquejo, en 1440 y 390 px. El contenido es visible sin JavaScript. No hay saltos de diseño al cargar.
**Para cerrar la fase:** Clari aprueba la portada completa. PageSpeed en celular sigue en 90 o más. Hay un solo H1.

## Fase 4 · Agenda (la parte web app)

- Calendario y horarios como componente de cliente. El resto de la página sigue renderizada en el servidor.
- API propia (route handlers de Next.js) para consultar los horarios libres y reservar.
- Validación de datos con un esquema compartido entre el formulario y la API (por ejemplo Zod), anti-spam y límite de pedidos.
- Estados completos: cargando, sin horarios, error, horario recién tomado por otro y confirmación.
- Aviso al equipo y confirmación a la persona.

**Para cerrar:** una prueba e2e reserva un turno de punta a punta y prueba los errores. Se cumple el checklist de `seguridad.md`: validación en el servidor, anti-spam, límite de pedidos y nada de datos personales en la URL ni en los logs. Funciona en celular. La reserva cuenta como conversión en la analítica.

## Fase 5 · Páginas para Google

Según el documento de SEO: `/contacto`, las páginas de servicio que el Planificador de palabras clave confirme y `/rubros/pagina-web-para-psicologos`. Cada una sigue la plantilla de página de servicio de `seo.md`.

**Para cerrar:** cada página pasa el checklist de `seo.md`. Los datos estructurados están validados en la prueba de resultados enriquecidos de Google. El sitemap incluye todas las páginas.

## Fase 6 · Lanzamiento

Nombre y dominio definitivos, HTTPS, una sola versión del dominio (la otra redirige), Search Console verificado y con el sitemap enviado, conversiones medidas, cabeceras de seguridad verificadas en securityheaders.com, texto de privacidad revisado, `npm audit` limpio, y textos sin `[valor]` ni `[texto]` pendientes.

**Para cerrar:** el checklist "Antes de publicar" del documento de SEO, completo.

## Fase 7 · Después de publicar

Una vez por mes: revisar Search Console, ajustar los títulos de las páginas con impresiones y sin clics, sumar una nota o un rubro, y pedir reseñas. Cada mejora sigue los mismos 7 pasos.
