#!/usr/bin/env bash
# Runs only when a Claude Code session opens in the repo.
# Its output goes into Claude's context before the first request.
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
rama="$(git branch --show-current 2>/dev/null)"
cat <<TXT
Asistente del proyecto web de Wowi (plugin guia-web).
Rama actual: ${rama:-desconocida}$( [ "$rama" = "main" ] && echo " (es main: antes de cambiar archivos hay que crear una rama corta desde origin/main actualizado)").
Con cada pedido, la skill "tarea" asiste a la persona y lo lleva por seis fases: entender, explorar, proponer, construir, verificar y entregar. Las reglas de docs/guardrails/seguridad.md no se saltean. La persona puede no ser programadora (Clari es del equipo de diseño): hablale en lenguaje simple, según docs/guardrails/como-hablar.md.
TXT
python3 -I "$(dirname "$0")/task_state.py" status 2>/dev/null
# Fail-safe check: is the loaded guia-web plugin this checkout's copy?
# Reads only the two plugin registry files; stays quiet when everything is fine.
python3 -I - "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/plugins" "$PWD" 2>/dev/null <<'PY' || true
import json, os, sys
plugins_dir, project = sys.argv[1], os.path.realpath(sys.argv[2])
def load(name):
    try:
        with open(os.path.join(plugins_dir, name), encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}
problems = []
market = load("known_marketplaces.json").get("xxxx-local")
if not isinstance(market, dict):
    problems.append("el marketplace xxxx-local no está registrado")
else:
    location = market.get("installLocation") or ""
    if not location or not os.path.isdir(location):
        problems.append("el marketplace xxxx-local apunta a una carpeta que ya no existe")
    elif os.path.realpath(location) != project:
        problems.append("el marketplace xxxx-local apunta a otra copia del proyecto")
entries = (load("installed_plugins.json").get("plugins") or {}).get("guia-web@xxxx-local") or []
cache = os.path.realpath(os.path.join(plugins_dir, "cache")) + os.sep
if isinstance(entries, dict):
    entries = [entries]
for entry in entries:
    path = entry.get("installPath", "") if isinstance(entry, dict) else ""
    if path and os.path.realpath(path).startswith(cache):
        problems.append("guia-web está instalado como una copia guardada que no se actualiza")
        break
if problems:
    print("[guia-web] Aviso: el plugin cargado puede no ser el de esta copia del proyecto ("
          + "; ".join(problems) + "). Las protecciones ya corren desde esta copia. Para la skill"
          " y los agentes, usá la alternativa que indica cada mensaje (leer plugins/guia-web/)."
          " La persona no tiene que hacer nada. Contáselo en una línea simple solo si le sirve;"
          " el detalle técnico (por ejemplo, /plugin marketplace update xxxx-local) solo si es técnica.")
PY
exit 0
