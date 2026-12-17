#!/usr/bin/env bash
# Runs before every Claude command or edit. If something breaks a security
# rule, it blocks it (exit 2) and tells Claude why.
input="$(cat)"
campo() { python3 -c 'import json,sys;d=json.load(sys.stdin).get("tool_input",{});print(d.get(sys.argv[1],""))' "$1" <<<"$input" 2>/dev/null; }
tool="$(python3 -c 'import json,sys;print(json.load(sys.stdin).get("tool_name",""))' <<<"$input" 2>/dev/null)"
bloquear() { echo "Bloqueado por la guía de seguridad del proyecto: $1" >&2; exit 2; }

case "$tool" in
  Bash)
    cmd="$(campo command)"
    echo "$cmd" | grep -Eq 'git +push.*(--force|-f( |$)|--force-with-lease)' && bloquear "no se fuerzan pushes."
    echo "$cmd" | grep -Eq 'git +push( +[^ ]+)? +(HEAD:)?main( |$)' && bloquear "no se sube directo a main; todo entra por PR."
    echo "$cmd" | grep -Eq 'git +(reset +--hard|rebase|filter-branch|filter-repo)' && bloquear "no se reescribe el historial."
    echo "$cmd" | grep -Eq 'rm +-[a-zA-Z]*r[a-zA-Z]*f|rm +-[a-zA-Z]*f[a-zA-Z]*r' && bloquear "no se borran carpetas con rm -rf."
    echo "$cmd" | grep -Eq '(cat|less|more|head|tail|grep|sed|awk|cp|mv|source|\.) .*\.env' && ! echo "$cmd" | grep -q '\.env\.example' && bloquear "los archivos .env no se leen ni se mueven."
    echo "$cmd" | grep -Eq '(curl|wget)[^|]*\| *(ba|z)?sh' && bloquear "no se ejecutan scripts descargados de internet."
    echo "$cmd" | grep -Eq '(vercel|netlify).*--prod' && bloquear "el deploy a producción lo hace una persona."
    echo "$cmd" | grep -Eq '(wrangler +(deploy|versions +deploy|secret)|opennextjs-cloudflare +(deploy|upload)|npm +run +deploy)' && bloquear "publicar y cargar claves en Cloudflare lo hace una persona (o GitHub, cuando algo entra a main)."
    ;;
  Edit|Write|MultiEdit|Read)
    f="$(campo file_path)"
    case "$f" in
      *.env.example) ;;
      *.env|*.env.*|*/.env|*/.env.*) bloquear "los archivos .env no se leen ni se editan; las claves las carga una persona." ;;
    esac
    ;;
esac
exit 0
