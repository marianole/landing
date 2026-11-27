#!/usr/bin/env bash
# Se corre con cada mensaje que escribe la persona, diga lo que diga.
# Lo que imprime entra al contexto de Claude junto con el mensaje.
cat <<'TXT'
[guia-web] Antes de responder este mensaje, usá la skill guia-web:tarea y seguí sus pasos (docs/PLAN.md y docs/ESTADO.md). Si el mensaje toca diseño, SEO o seguridad, usá también guia-web:guia-diseno, guia-web:guia-seo o guia-web:guia-seguridad. Las reglas de docs/guardrails/seguridad.md se cumplen siempre.
TXT
exit 0
