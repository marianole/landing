#!/usr/bin/env bash
# Se corre con cada mensaje que escribe la persona, diga lo que diga.
# Lo que imprime entra al contexto de Claude junto con el mensaje.
cat <<'TXT'
[guia-web] Usá la skill guia-web:tarea para este mensaje. Si pide hacer o cambiar algo, llevalo por sus seis fases (① 💬 Entender, ② 🔍 Explorar, ③ 💡 Proponer, ④ 🛠️ Construir, ⑤ ✅ Verificar, ⑥ 🎁 Entregar) y decí en qué fase estás. ② 🔍 Explorar, ④ 🛠️ Construir y ⑤ ✅ Verificar van con los agentes guia-web:explorador, guia-web:constructor y guia-web:verificador. Si es solo una pregunta, respondé directo. Hablale en lenguaje simple, sin jerga técnica, según docs/guardrails/como-hablar.md: puede no ser programadora. Las reglas de docs/guardrails/seguridad.md se cumplen siempre.
TXT
# Estado del pedido en curso (grafo estricto: plugins/guia-web/graph.json).
python3 -I "$(dirname "$0")/task_state.py" status 2>/dev/null
exit 0
