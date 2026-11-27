---
name: cerrar-fase
description: Repasa los chequeos de la fase actual antes de pasar a la siguiente.
disable-model-invocation: true
---

1. Leé `docs/ESTADO.md` y la fase actual en `docs/PLAN.md`.
2. Listá las tareas de la fase que siguen abiertas.
3. Corré los chequeos automáticos y mostrá una tabla con cada chequeo, su resultado (✔ / ✘) y la evidencia:
   - `npm run check`
   - `npm run test`
   - `npm run build`
   - `npm run test:e2e`
   - `npm audit --audit-level=high`
4. Listá lo que necesita una mirada humana (por ejemplo, que el equipo de diseño apruebe) y preguntá cómo está.
5. Si la persona confirma, en `ESTADO.md`:
   - pasá la fase a "Fases cerradas", con la fecha y lo pendiente;
   - anotá la fase siguiente como la actual.
6. Si algún chequeo de **seguridad** da ✘, recomendá no avanzar hasta arreglarlo y explicá por qué.
