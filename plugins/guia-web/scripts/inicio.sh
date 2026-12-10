#!/usr/bin/env bash
# Se corre solo al abrir una sesión de Claude Code en el repo.
# Lo que imprime entra al contexto de Claude antes del primer pedido.
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
rama="$(git branch --show-current 2>/dev/null)"
cat <<TXT
Asistente del proyecto web de XXXX (plugin guia-web).
Rama actual: ${rama:-desconocida}$( [ "$rama" = "main" ] && echo " (es main: antes de cambiar archivos hay que crear una rama corta desde origin/main actualizado)").
Con cada pedido, la skill "tarea" asiste a la persona y lo lleva por seis fases: entender, explorar, proponer, construir, verificar y entregar. Las reglas de docs/guardrails/seguridad.md no se saltean. La persona puede no ser programadora (Clari es del equipo de diseño): hablale en lenguaje simple, según docs/guardrails/como-hablar.md.
TXT
python3 -I "$(dirname "$0")/task_state.py" status 2>/dev/null
exit 0
