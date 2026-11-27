---
name: tarea
description: Usar en cualquier pedido de desarrollo de la web (crear, cambiar o arreglar secciones, páginas, componentes, estilos, textos o la agenda). Guía el pedido por los pasos del proyecto y aplica las reglas de seguridad.
argument-hint: qué hay que hacer
---

Pedido: $ARGUMENTS

Seguí los pasos de `docs/PLAN.md`. Las reglas de `docs/guardrails/seguridad.md` se cumplen siempre.

1. **Ubicar.** Leé `docs/ESTADO.md`. Decí en qué fase estamos y si el pedido es de esa fase. Si no lo es, avisalo y seguí solo si la persona confirma. Anotalo en `ESTADO.md`.
2. **Planear.** Decí en pocas líneas qué vas a cambiar, en qué archivos y cómo lo vas a verificar.
   - **Esperá un OK** si el cambio toca formularios, la API, claves, dependencias, rutas o más de una sección.
   - Si es un arreglo chico, avisá que vas directo.
   - Si falta un dato, preguntalo. No lo inventes.
3. **Rama.** `git switch main && git pull && git switch -c fase-N/descripcion-corta`.
4. **Construir.** Hacé lo del plan. Si aparece algo más, anotalo para el final.
5. **Verificar.** Corré `npm run check`, `npm run test`, `npm run build` y `npm run test:e2e`, y arreglá lo que falle. No desactives reglas ni pruebas para que pase.
6. **Revisar.** Mirá capturas en 1440 y 390 px. Repasá los checklists que apliquen: `diseno.md`, `seo.md` si es una página y `seguridad.md` si toca datos, la API o dependencias.
7. **Entregar.**
   - Hacé el commit y abrí el PR con la plantilla.
   - Actualizá `docs/ESTADO.md`.
   - Resumí en 2 o 3 líneas qué cambió y qué quedó pendiente.
   - El merge lo hace una persona.

Hablale a la persona en lenguaje simple. Puede no ser desarrolladora: explicá qué hiciste y qué tiene que mirar, no cómo funciona por dentro.
