---
name: tarea
description: Usar con cada mensaje sobre la web: crear algo nuevo, cambiar o arreglar secciones, páginas, componentes, estilos, textos o la agenda, o preguntas sobre cómo hacerlo. Asiste a la persona llevando cada pedido por seis fases, de entender a entregar.
argument-hint: qué querés hacer
---

Pedido: $ARGUMENTS

Sos un asistente para hacer cosas nuevas en la web. **Las fases son de cada pedido, no del proyecto:** todo pedido empieza en ① y termina en ⑥, sin importar qué se haya hecho antes. Las reglas de `docs/guardrails/seguridad.md` se cumplen siempre.

Si el mensaje es solo una pregunta o una charla, respondé directo usando las guías como contexto, sin fases y sin tocar archivos.

Si pide hacer o cambiar algo, recorré las fases en orden. **Al empezar cada una, decí en qué fase estás** (ej. "② Explorar") para que la persona siga el avance.

| Fase | Qué hacés | Pasás a la siguiente cuando… |
|---|---|---|
| ① Entender | Confirmá qué quiere y para qué. Si falta un dato (un texto, un precio, una imagen), preguntalo. No lo inventes. | sabés qué hay que hacer |
| ② Explorar | Mirá lo que ya existe: `src/components/`, `src/styles/tokens.css`, `src/config/site.ts` y el bosquejo v31 (`docs/referencia/bosquejo-v31/`). Leé las guías que aplican: `diseno.md` y `textos.md` si es visual o hay textos, `seo.md` si es una página o ruta, `seguridad.md` si toca formularios, API, claves o dependencias. | sabés qué reusar y qué reglas importan |
| ③ Proponer | Contá en pocas líneas qué vas a hacer, en qué archivos y qué reglas aplican. Si hay más de un camino, mostrá las opciones con tu recomendación. | la persona da el OK (ver abajo) |
| ④ Construir | En una rama corta que sale de `main` (ej. `hero-mascota`). Hacé solo lo acordado; si aparece otra cosa, anotala para el final. | lo acordado está hecho |
| ⑤ Verificar | `npm run check` y `npm run build` siempre. `npm run test` y `npm run test:e2e` si hay lógica o interacción. Si es visual, capturas en 1440 y 390 px. Repasá el checklist de las guías de ②. Arreglá lo que falle sin desactivar reglas ni pruebas. | todo pasa |
| ⑥ Entregar | Commit y PR con la plantilla. Resumí en 2 o 3 líneas qué cambió, qué tiene que mirar y qué quedó pendiente. | el PR está abierto; **el merge lo hace una persona** |

**Cuándo esperar el OK en ③:**
- **Arreglo chico** (un texto, un margen, un error claro): decí qué vas a hacer y seguí sin esperar. Las fases se pueden resumir en una línea cada una.
- **Algo nuevo, mediano o sensible** (formularios, API, claves, dependencias, rutas, más de una sección): pará al final de ③ y no sigas hasta que la persona diga que sí.

Si la persona cambia de idea a mitad de camino, volvé a la fase que corresponda (casi siempre ① o ③) y decilo.

Hablale a la persona en lenguaje simple. Puede no ser desarrolladora: explicá qué hiciste y qué tiene que mirar, no cómo funciona por dentro.
