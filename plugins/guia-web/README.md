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
  - `tarea`: se activa con cada mensaje y lleva cada pedido por seis fases, avisando en cuál está:
    1. **Entender** qué querés y para qué.
    2. **Explorar** lo que ya existe y las guías que aplican.
    3. **Proponer** qué va a hacer, con opciones si hay más de un camino. Lo chico sigue directo; lo nuevo o sensible espera tu OK.
    4. **Construir** solo lo acordado, en una rama.
    5. **Verificar** con los chequeos y capturas.
    6. **Entregar** en un PR con un resumen. El merge lo hacés vos.

    Las fases son de cada pedido, no del proyecto: cada cosa nueva arranca en la 1.

    Funcionan como un **grafo**, no como una línea: cada fase puede volver a una anterior. Por ejemplo, si falla la verificación vuelve a construir; si falta un dato al explorar vuelve a preguntarte; si cambiás de idea vuelve a la 1. Claude avisa cada salto en palabras simples ("🔁 Volvemos a 🛠️ Construir: en celular el título se corta"), y si el mismo arreglo falla 3 veces te lo consulta. El diagrama y la tabla de saltos están en `skills/tarea/SKILL.md`.

- **Agentes (`agents/`):** las fases 2, 4 y 5 las hace un agente aparte, que trabaja en su propio contexto y devuelve solo un resumen. Así la conversación principal no se llena de archivos leídos ni de logs.
  - `explorador` (fase 2): solo lee y devuelve qué reusar y qué reglas aplican.
  - `constructor` (fase 4): implementa el plan aprobado en una rama. No commitea.
  - `verificador` (fase 5): corre los chequeos y devuelve una tabla ✔/✘. No arregla.

  Los tres usan Opus (`model: opus` en cada archivo de `agents/`).

  Las fases 1, 3 y 6 quedan en la conversación principal porque te hablan a vos. Las protecciones de seguridad también corren dentro de los agentes.
  - `guia-diseno`, `guia-seo` y `guia-seguridad`: se activan solas según lo que se toque.
  - `/guia-web:revisar`: se usa a mano.

**Lenguaje:** Claude le habla a la persona sin jerga técnica, porque puede no ser programadora. Las reglas y el glosario están en `docs/guardrails/como-hablar.md`.

Las reglas en sí están en `docs/guardrails/`. Para cambiar el plugin: editar esta carpeta y correr `/reload-plugins` en Claude Code. Para probarlo: `claude plugin validate ./plugins/guia-web`.
