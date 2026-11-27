# guia-web

Plugin local de Claude Code que vive en este repo y se activa solo cuando alguien abre el proyecto (después de confiar en la carpeta).

- **Al empezar cada sesión:** le cuenta a Claude en qué rama está y le avisa si es `main`.
- **Con cada mensaje que escribís, diga lo que diga:** le recuerda a Claude que use la skill `tarea` para asistirte (`scripts/cada-pedido.sh`).
- **Antes de cada comando o edición:** bloquea lo inseguro:
  - subir directo a `main`, forzar pushes o reescribir el historial;
  - borrar con `rm -rf`;
  - leer o editar los `.env`;
  - correr scripts bajados de internet;
  - hacer deploy a producción.
- **Skills:**
  - `tarea`: se activa con cada mensaje. No es un proceso por fases: entiende qué querés hacer, busca lo que ya existe, trae las guías que aplican y propone. Lo chico lo hace directo; lo nuevo o sensible lo planea y espera tu OK.
  - `guia-diseno`, `guia-seo` y `guia-seguridad`: se activan solas según lo que se toque.
  - `/guia-web:revisar`: se usa a mano.

Las reglas en sí están en `docs/guardrails/`. Para cambiar el plugin: editar esta carpeta y correr `/reload-plugins` en Claude Code. Para probarlo: `claude plugin validate ./plugins/guia-web`.
