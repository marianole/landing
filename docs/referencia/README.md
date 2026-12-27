# Referencia de diseño

## wowi-web (27/12/2026)

La última versión aprobada de la landing de Wowi, que mandó el equipo de diseño el 27/12/2026:

- `wowi-web-2712/index.html`: un solo archivo con todas sus imágenes y tipografías adentro; se abre en el navegador tal cual.

También es una referencia visual, no código para copiar. Las reglas de `docs/guardrails/` siguen mandando (por ejemplo, la web no usa la palabra "programamos", que aparece en una respuesta de Preguntas del diseño). Que esta versión reemplace al bosquejo v31 como referencia en `diseno.md` y `CLAUDE.md` es un cambio aparte, que decide quien revisa.

## Bosquejo v31

Una copia del diseño aprobado ("XXXX — bosquejo v31", del artifact de diseño) para usar mientras se construye:

- `bosquejo-v31/index.html`: se abre en el navegador tal cual, con todas sus imágenes y tipografías.
- `bosquejo-v31/captura-escritorio.png` y `captura-celular.png`: la página completa en 1440 y 390 px.
- `bosquejo-v31/img/`: las imágenes y tipografías originales. Cuando se usen, se **mueven** a `public/img/` con nombres claros en inglés, en kebab-case y sin tildes (ej. `mascot-waving.webp`): se borran de acá y `index.html` pasa a apuntar a `../../../public/img/<nombre>.webp`. Así cada imagen está una sola vez en el repo y el bosquejo se sigue viendo completo.

**Es una referencia visual, no código para copiar.** La web se construye de nuevo con los componentes de Next.js, siguiendo `docs/guardrails/`.

Diferencias que ya están decididas y mandan sobre el bosquejo:

- El texto del hero dice "programamos". En la web va sin esa palabra (ver `textos.md`): por ejemplo, "Hacemos tu página web a medida, para que más gente te encuentre y te escriba".
- Las opiniones de clientes son ejemplos (`[comentario real]`) hasta tener comentarios reales y su permiso.
- Los datos de contacto (`[hola@xxxx.com.ar]`, `[@xxxx]`) se toman de `src/config/site.ts`. En la web, el nombre XXXX del bosquejo es **Wowi** (agencia y mascota), también desde `src/config/site.ts`. La mascota cambió respecto del bosquejo: ahora es Wowi, un erizo de peluche, como en la página "Mascota" del archivo de diseño.
