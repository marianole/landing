#!/usr/bin/env bash
# Se corre solo al abrir una sesión de Claude Code en el repo.
# Lo que imprime entra al contexto de Claude antes del primer pedido.
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
fase="$(grep -m1 '^\*\*Fase actual:\*\*' docs/ESTADO.md 2>/dev/null | sed 's/\*\*Fase actual:\*\* *//')"
rama="$(git branch --show-current 2>/dev/null)"
pendientes="$(awk '/^## Tareas de la fase actual/{f=1;next} /^## /{f=0} f && /- \[ \]/' docs/ESTADO.md 2>/dev/null | head -8)"
cat <<TXT
Guía del proyecto web de XXXX (plugin guia-web).
Fase actual: ${fase:-sin definir en docs/ESTADO.md}.
Rama actual: ${rama:-desconocida}$( [ "$rama" = "main" ] && echo " (es main: para trabajar hay que crear una rama fase-N/descripcion)").
Tareas abiertas de la fase:
${pendientes:-  (ninguna anotada)}
Cada pedido de desarrollo sigue los pasos de docs/PLAN.md (skill "tarea"). Las reglas de docs/guardrails/seguridad.md no se saltean. Diseño, textos y SEO están en docs/guardrails/.
Al saludar a la persona, contale en una o dos líneas en qué fase está el proyecto y qué tareas siguen abiertas.
TXT
exit 0
