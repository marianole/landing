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
4. Devolvé una lista ordenada por gravedad, con la seguridad primero. Escribila en lenguaje simple, según `docs/guardrails/como-hablar.md`:
   - qué se ve mal y dónde en la página (ej. "en celular, el título del hero se corta");
   - por qué importa, en una frase;
   - las capturas que lo muestran.

   Al final, decí por dónde empezar. Los detalles técnicos (archivo, línea, regla) van aparte, en una sección "Para quien programa", al final de todo.

Los arreglos se hacen después, pidiéndoselos a Claude.
