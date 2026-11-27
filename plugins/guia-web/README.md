# guia-web

Plugin local de Claude Code que vive en este repo y se activa solo cuando alguien abre el proyecto (después de confiar en la carpeta).

- **Al empezar cada sesión:** le cuenta a Claude en qué fase está el proyecto, en qué rama está y qué tareas siguen abiertas (`docs/ESTADO.md`).
- **Con cada mensaje que escribís, diga lo que diga:** le recuerda a Claude que use la skill `tarea` y siga los pasos del plan (`scripts/cada-pedido.sh`).
- **Antes de cada comando o edición:** bloquea lo inseguro:
  - subir directo a `main`, forzar pushes o reescribir el historial;
  - borrar con `rm -rf`;
  - leer o editar los `.env`;
  - correr scripts bajados de internet;
  - hacer deploy a producción.
- **Skills:**
  - `tarea`: se activa con cada mensaje (por el aviso de arriba).
  - `guia-diseno`, `guia-seo` y `guia-seguridad`: se activan solas según lo que se toque.
  - `/guia-web:revisar` y `/guia-web:cerrar-fase`: se usan a mano.

Las reglas en sí están en `docs/guardrails/`. Para cambiar el plugin: editar esta carpeta y correr `/reload-plugins` en Claude Code. Para probarlo: `claude plugin validate ./plugins/guia-web`.
