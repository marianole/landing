#!/usr/bin/env bash
# Se corre solo al abrir una sesión de Claude Code en el repo.
# Lo que imprime entra al contexto de Claude antes del primer pedido.
# El estado sale de docs/state.json (el grafo de fases).
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
python3 -I "$(dirname "$0")/state.py" summary 2>/dev/null || echo "Guía del proyecto web de XXXX (plugin guia-web): no se pudo leer docs/state.json."
exit 0
