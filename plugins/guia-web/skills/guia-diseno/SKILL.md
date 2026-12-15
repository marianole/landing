---
name: guia-diseno
description: Usar antes de escribir o cambiar cualquier cosa visual de la web (componentes, CSS, colores, tipografías, imágenes, animaciones, secciones). Trae la paleta, las tipografías, lo prohibido y el checklist de diseño.
---

Antes de tocar algo visual, leé `docs/guardrails/diseno.md` y `docs/guardrails/textos.md` y aplicalos.

Lo que más se olvida:

- Solo los colores de `src/styles/tokens.css` (`--cream`, `--violet`, `--lime`, `--ink`, `--sand`, `--lavender`, `--violet-gray`, `--line`, `--white`, `--whatsapp`). Nada de hex sueltos. Nunca lima sobre crema (`--lime` sobre `--cream`).
- Los nombres de clases, tokens e imágenes van en inglés; los textos que se ven, en castellano.
- Los títulos van en Hilo: Bold desde 48 px, Regular desde 32 px. El resto va en Barlow.
- Imágenes de fieltro con fondo transparente. Nada de emojis ni íconos de línea.
- Sin etiquetas arriba de los títulos, sin numeración 01/02/03, sin degradés en el texto, sin vidrio ni brillos.
- El contenido se ve aunque la animación no corra, y se respeta `prefers-reduced-motion`.
- Se revisa en 1440 y 390 px contra el bosquejo v31.

Si el pedido pide algo que choca con estas reglas, avisá y proponé la alternativa que sí respeta el diseño.
