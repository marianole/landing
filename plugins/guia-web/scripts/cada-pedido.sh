#!/usr/bin/env bash
# Runs with every message the person writes, whatever it says.
# Its output goes into Claude's context along with the message.
cat <<'TXT'
[guia-web] Usá la skill guia-web:tarea para este mensaje. Si pide hacer o cambiar algo, llevalo por sus seis fases (① 💬 Entender, ② 🔍 Explorar, ③ 💡 Proponer, ④ 🛠️ Construir, ⑤ ✅ Verificar, ⑥ 🎁 Entregar) y decí en qué fase estás. ② 🔍 Explorar, ④ 🛠️ Construir y ⑤ ✅ Verificar van con los agentes guia-web:explorador, guia-web:constructor y guia-web:verificador. Si es solo una pregunta, respondé directo. Hablale en lenguaje simple, sin jerga técnica, según docs/guardrails/como-hablar.md: puede no ser programadora. Las reglas de docs/guardrails/seguridad.md se cumplen siempre.
Si la skill guia-web:tarea no está disponible en esta sesión, leé plugins/guia-web/skills/tarea/SKILL.md (y, cuando aplique, las otras skills de plugins/guia-web/skills/) y seguila como si fuera la skill. Si los agentes guia-web:explorador, guia-web:constructor, guia-web:verificador o guia-web:phase-auditor no están disponibles, usá un agente general-purpose cuyo prompt empiece con el contenido completo de plugins/guia-web/agents/<nombre>.md. A la persona no le pidas nada por esto.
TXT
# State of the current request (strict graph: plugins/guia-web/graph.json).
python3 -I "$(dirname "$0")/task_state.py" status 2>/dev/null
exit 0
