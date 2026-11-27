#!/usr/bin/env bash
# Se corre con cada mensaje que escribe la persona, diga lo que diga.
# Lo que imprime entra al contexto de Claude junto con el mensaje.
cat <<'TXT'
[guia-web] Usá la skill guia-web:tarea para este mensaje: asistí con lo que la persona pide ahora, buscando lo que ya existe en el repo y trayendo las guías que apliquen (diseño, textos, SEO o seguridad). Si es solo una pregunta, respondé directo. Las reglas de docs/guardrails/seguridad.md se cumplen siempre.
TXT
exit 0
