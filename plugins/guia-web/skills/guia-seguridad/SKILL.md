---
name: guia-seguridad
description: Usar antes de tocar formularios, la agenda, rutas de API, variables de entorno, claves, cabeceras, next.config, analítica o scripts de terceros, o antes de sumar o actualizar dependencias.
---

Leé `docs/guardrails/seguridad.md` y cumplilo entero. Estos cambios **siempre** llevan un plan aprobado antes de empezar.

Lo que más se olvida:

- Las claves van solo en variables de entorno, con `server-only` en el código que las usa. Nunca van en `NEXT_PUBLIC_`.
- Validá en el servidor con Zod, sumá anti-spam y un límite de pedidos, y devolvé errores genéricos.
- Los datos personales no van en la URL ni en los logs.
- Una dependencia nueva se pide: qué hace, por qué hace falta y quién la mantiene.
- Al terminar, recorré el checklist de seguridad y marcá cada punto.
