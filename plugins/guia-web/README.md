# guia-web

Plugin local de Claude Code que vive en este repo y se activa solo cuando alguien abre el proyecto (después de confiar en la carpeta).

## El grafo de fases

El estado del proyecto está en `docs/state.json`: cada fase es un nodo con su estado (`locked`, `in_progress` o `closed`), sus dependencias (`requires`), los archivos que le pertenecen (`paths`), sus tareas y sus compuertas. `docs/ESTADO.md` se genera desde ahí. Todo lo maneja `scripts/state.py`, que usa solo Python estándar:

```bash
python3 -I plugins/guia-web/scripts/state.py validate        # revisa el grafo y sus reglas
python3 -I plugins/guia-web/scripts/state.py render          # vuelve a armar docs/ESTADO.md
python3 -I plugins/guia-web/scripts/state.py files-outside   # archivos cambiados que no son de la fase en curso
python3 -I plugins/guia-web/scripts/state.py task|gate|close …  # transiciones (las usa /guia-web:cerrar-fase)
```

Reglas que hace cumplir:

- Una fase pasa a en curso solo si todo lo que `requires` está cerrado. El grafo no puede tener ciclos.
- Una fase se cierra solo con todas sus tareas hechas y todas sus compuertas en ✔. Una compuerta humana necesita `approved_by`.
- Solo se editan los archivos de una fase en curso, desde una rama `fase-N/…` de esa fase. Lo de `always_allowed` (docs, plugin, configuración de Claude y de GitHub) se puede editar siempre.
- Las excepciones necesitan fase, archivos, motivo, quién la aprobó y fecha.

## Qué hace

- **Al empezar cada sesión:** le cuenta a Claude en qué fase está el proyecto, en qué rama está y qué tareas siguen abiertas.
- **Antes de cada comando o edición** (`proteger.sh`), bloquea lo inseguro:
  - subir directo a `main`, forzar pushes o reescribir el historial;
  - borrar con `rm -rf`;
  - leer o editar los `.env`;
  - correr scripts bajados de internet;
  - hacer deploy a producción.
- **Antes de cada edición** (`state.py guard`), bloquea los archivos que no son de la fase en curso y las ediciones a mano de `docs/ESTADO.md`.
- **Después de editar `docs/state.json`** (`state.py post-edit`), valida el grafo, avisa si quedó inválido y regenera `docs/ESTADO.md`.
- **En el CI** (`.github/workflows/state.yml`), corre `validate` y `render --check` en cada PR.
- **Agente `phase-auditor`:** revisa la fase en curso (tareas, compuertas, archivos fuera de fase y seguridad) y devuelve un veredicto con evidencia. Solo lee y corre chequeos; no cambia nada.
- **Skills:**
  - `tarea`: se activa sola en cualquier pedido de desarrollo.
  - `guia-diseno`, `guia-seo` y `guia-seguridad`: se activan solas según lo que se toque.
  - `/guia-web:revisar` y `/guia-web:cerrar-fase` (que usa el `phase-auditor`): se usan a mano.

**Límite:** el guard de fases mira las herramientas de edición de Claude. Un comando de terminal que escriba archivos no pasa por ahí. Por eso también están el CI, el `files-outside` del auditor y la revisión del PR por una persona.

Las reglas en sí están en `docs/guardrails/` y `docs/PLAN.md`. Para cambiar el plugin: editar esta carpeta y correr `/reload-plugins` en Claude Code. Para probarlo: `claude plugin validate ./plugins/guia-web`.
