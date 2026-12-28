# guia-web

Plugin local de Claude Code que vive en este repo y se activa solo cuando alguien abre el proyecto (después de confiar en la carpeta).

**Sin pasos de instalación.** Los hooks (lo que corre al abrir la sesión, con cada mensaje y antes de cada comando) están en `.claude/settings.json` del repo, no en `hooks/hooks.json` (que queda vacío para que no corran dos veces). Llaman a los scripts con `"$CLAUDE_PROJECT_DIR"/plugins/guia-web/scripts/…`, así que siempre corren desde la copia del proyecto que está abierta (también en los worktrees de la app de escritorio) y se leen de nuevo en cada mensaje, aunque la charla haya empezado antes del cambio. Así no dependen de que el marketplace `xxxx-local` esté registrado ni de la copia guardada del plugin (con versión fija 1.0.0), que puede apuntar a otra carpeta o quedar vieja.

**Alternativa si el plugin no cargó o es viejo:** con cada mensaje, `scripts/cada-pedido.sh` le indica a Claude que, si la skill `guia-web:tarea` no está disponible, lea `skills/tarea/SKILL.md` (y las otras skills de `skills/` cuando apliquen) y la siga igual; y que, si faltan los agentes, use un agente general-purpose cuyo prompt empiece con el contenido de `agents/<nombre>.md`. Al abrir la sesión, `scripts/inicio.sh` revisa (sin bloquear nada y en silencio si todo está bien) si el plugin cargado es el de esta copia y, si no, se lo avisa a Claude. La persona no tiene que hacer nada.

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
    6. **Entregar** en un PR en inglés, con un resumen en castellano simple. El merge lo hacés vos.

    Las fases son de cada pedido, no del proyecto: cada cosa nueva arranca en la 1.

    Funcionan como un **grafo**, no como una línea: cada fase puede volver a una anterior. Por ejemplo, si falla la verificación vuelve a construir; si falta un dato al explorar vuelve a preguntarte; si cambiás de idea vuelve a la 1. Claude avisa cada salto en palabras simples ("🔁 Volvemos a 🛠️ Construir: en celular el título se corta"), y si el mismo arreglo falla 3 veces te lo consulta. El diagrama y la tabla de saltos están en `skills/tarea/SKILL.md`.

- **Grafo estricto:** el grafo está en `graph.json` (nodos, saltos permitidos y reglas), y el pedido en curso en `.claude/task-state.json`, que no se sube. Solo lo cambia `scripts/task_state.py`. El hook `task_state.py guard` hace cumplir el grafo:
  - no se editan archivos fuera de ④ Construir ni en `main`;
  - commit y PR solo en ⑥ Entregar, con el auditor en ✔;
  - el PR va siempre contra `main` (`--base main`), y no se le cambia la base a otra rama con `gh pr edit`; la rama sale de `origin/main` actualizado, no se encadenan PRs y se borra después del merge;
  - el estado no se toca a mano.

  El script también rechaza los saltos que no están en el grafo, el paso a ④ sin OK en un pedido grande, el paso a ⑥ sin verificación en ✔ y más de 3 vueltas de ⑤ a ④. Con cada mensaje, Claude recibe en qué fase está el pedido. El CI (`.github/workflows/graph.yml`) revisa que `graph.json` sea válido y coincida con el diagrama de `skills/tarea/SKILL.md`.

  **Límite:** el hook ve las ediciones de Claude, pero no todo lo que un comando de terminal escribe en archivos. Por eso el auditor también compara los cambios con el plan, y el PR lo revisa una persona. Además, el hook busca `git commit` y `gh pr create|edit` en el texto del comando, así que también bloquea cuando aparecen entre comillas dentro de otro comando (por ejemplo, en un `echo`); si pasa, se escribe ese texto en un archivo aparte.
- **Agentes (`agents/`):** las fases 2, 4 y 5 las hace un agente aparte, que trabaja en su propio contexto y devuelve solo un resumen. Así la conversación principal no se llena de archivos leídos ni de logs.
  - `explorador` (fase 2): solo lee y devuelve qué reusar y qué reglas aplican.
  - `constructor` (fase 4): implementa el plan aprobado en una rama que sale de `origin/main`. Las imágenes del bosquejo las mueve a `public/img/` con nombre en inglés (no las copia). No commitea.
  - `verificador` (fase 5): corre los chequeos y devuelve una tabla ✔/✘. No arregla.
  - `phase-auditor` (fase 6, antes del commit): revisa que el recorrido respete el grafo, que estén los OK, que la rama salga de `origin/main` sin commits de otras ramas, que los cambios coincidan con el plan y que commit y PR estén en inglés, con el resumen del PR en castellano. Registra el veredicto; sin ✔ no hay commit.

  Los cuatro usan Opus (`model: opus` en cada archivo de `agents/`).

  Las fases 1, 3 y 6 quedan en la conversación principal porque te hablan a vos. Las protecciones de seguridad también corren dentro de los agentes.
  - `guia-diseno`, `guia-seo` y `guia-seguridad`: se activan solas según lo que se toque.
  - `/guia-web:revisar`: se usa a mano.

**Lenguaje:** Claude le habla a la persona en castellano y sin jerga técnica, porque puede no ser programadora. Las reglas y el glosario están en `docs/guardrails/como-hablar.md`. El código, las ramas, los commits y los PR van en inglés ("Idioma" en `docs/guardrails/codigo.md`).

Las reglas en sí están en `docs/guardrails/`. Para cambiar el plugin: editar esta carpeta. Los hooks y la alternativa de arriba toman los cambios en el próximo mensaje; para que la skill y los agentes registrados también los tomen, correr `/reload-plugins` en Claude Code. Para probarlo: `claude plugin validate ./plugins/guia-web`.
