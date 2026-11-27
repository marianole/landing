---
name: revisar
description: Audita una sección o página contra el diseño, los textos, el SEO y la seguridad, sin cambiar nada.
argument-hint: sección o ruta (ej. "Experiencia" o "/contacto")
disable-model-invocation: true
---

Revisá $ARGUMENTS **sin modificar archivos**.

1. Sacá capturas en 1440 y 390 px y comparalas con el bosquejo v31.
2. Recorré los checklists de `docs/guardrails/diseno.md` y `textos.md`. Sumá `seo.md` si es una página y `seguridad.md` si tiene formularios o API.
3. Corré axe con Playwright sobre esa ruta.
4. Devolvé una lista ordenada por gravedad, con la seguridad primero: qué falla, dónde (archivo y línea) y qué regla rompe. Al final, decí por dónde empezar.

Los arreglos se hacen después, con la skill `tarea`.
