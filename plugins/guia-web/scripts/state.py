#!/usr/bin/env python3
"""Phase graph for the XXXX website.

docs/state.json is the source of truth: phases are nodes, `requires` are edges.
docs/ESTADO.md is generated from it (never edited by hand).

Usage:
  state.py validate                 check the graph and its rules
  state.py render [--check]         write docs/ESTADO.md (or fail if it is stale)
  state.py summary                  short text for the SessionStart hook
  state.py files-outside [BASE]     changed files (vs BASE, default main) the active phases don't own
  state.py task PHASE TASK --by NAME [--decision TEXT]
  state.py gate PHASE GATE --result pass|fail --evidence TEXT [--by NAME]
  state.py close PHASE --by NAME    close a phase and unlock the ones that depend on it
  state.py guard                    PreToolUse hook (reads the hook JSON on stdin)
  state.py post-edit                PostToolUse hook (validates and re-renders after editing state.json)

Only the standard library is used (Python 3.9+).
"""
import argparse
import datetime
import json
import os
import re
import subprocess
import sys

STATE_REL = "docs/state.json"
VIEW_REL = "docs/ESTADO.md"
STATUSES = ("locked", "in_progress", "closed")
STATUS_ES = {"locked": "bloqueada", "in_progress": "en curso", "closed": "cerrada"}
BRANCH_RE = re.compile(r"^fase-(\d+)/")


# ---------- helpers ----------

def git(root, *args):
    try:
        out = subprocess.run(["git", "-C", root, *args], capture_output=True, text=True, check=False)
        return out.stdout.strip() if out.returncode == 0 else ""
    except OSError:
        return ""


def find_root(start):
    d = os.path.abspath(start)
    while not os.path.isdir(d):
        d = os.path.dirname(d)
    return git(d, "rev-parse", "--show-toplevel") or None


def load(root):
    with open(os.path.join(root, STATE_REL), encoding="utf-8") as f:
        return json.load(f)


def save(root, state):
    with open(os.path.join(root, STATE_REL), "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)
        f.write("\n")


def today():
    return datetime.date.today().isoformat()


def glob_to_regex(pattern):
    out, i = "", 0
    while i < len(pattern):
        if pattern.startswith("**", i):
            out += ".*"
            i += 2
        elif pattern[i] == "*":
            out += "[^/]*"
            i += 1
        elif pattern[i] == "?":
            out += "[^/]"
            i += 1
        else:
            out += re.escape(pattern[i])
            i += 1
    return re.compile("^" + out + "$")


def matches(rel, patterns):
    return any(glob_to_regex(p).match(rel) for p in patterns)


def by_id(state):
    return {p["id"]: p for p in state.get("phases", [])}


def active(state):
    return [p for p in state["phases"] if p["status"] == "in_progress"]


# ---------- validation ----------

def gate_passed(g):
    if g.get("kind") == "auto":
        return g.get("result") == "pass" and bool(g.get("evidence"))
    return bool(g.get("approved_by"))


def validate(state):
    errors = []
    phases = state.get("phases")
    if not isinstance(phases, list) or not phases:
        return ["`phases` tiene que ser una lista con al menos una fase."]
    ids, numbers = set(), set()
    for p in phases:
        pid = p.get("id")
        if not pid or pid in ids:
            errors.append("Fase sin id o con id repetido: %r." % pid)
        ids.add(pid)
        if p.get("number") in numbers:
            errors.append("Número de fase repetido: %r." % p.get("number"))
        numbers.add(p.get("number"))
        if p.get("status") not in STATUSES:
            errors.append("%s: estado %r inválido (usar %s)." % (pid, p.get("status"), ", ".join(STATUSES)))
        for key in ("requires", "paths", "tasks", "gates"):
            if not isinstance(p.get(key), list):
                errors.append("%s: `%s` tiene que ser una lista." % (pid, key))
    if errors:
        return errors

    graph = by_id(state)
    for p in phases:
        for r in p["requires"]:
            if r not in graph:
                errors.append("%s requiere %r, que no existe." % (p["id"], r))
    if errors:
        return errors

    # The graph must be acyclic.
    seen, stack = set(), set()

    def visit(pid):
        if pid in stack:
            return True
        if pid in seen:
            return False
        stack.add(pid)
        cyc = any(visit(r) for r in graph[pid]["requires"])
        stack.discard(pid)
        seen.add(pid)
        return cyc

    if any(visit(pid) for pid in graph):
        errors.append("El grafo de fases tiene un ciclo en `requires`.")
        return errors

    for p in phases:
        pid, st = p["id"], p["status"]
        if st in ("in_progress", "closed"):
            pend = [r for r in p["requires"] if graph[r]["status"] != "closed"]
            if pend:
                errors.append("%s está %s pero sus dependencias no están cerradas: %s." % (pid, STATUS_ES[st], ", ".join(pend)))
        for t in p["tasks"]:
            if t.get("status") not in ("open", "done"):
                errors.append("%s/%s: estado de tarea %r inválido (open o done)." % (pid, t.get("id"), t.get("status")))
            if t.get("status") == "done" and not (t.get("done_by") and t.get("done_at")):
                errors.append("%s/%s: una tarea hecha necesita `done_by` y `done_at`." % (pid, t.get("id")))
        for g in p["gates"]:
            if g.get("kind") not in ("auto", "human"):
                errors.append("%s/%s: `kind` tiene que ser auto o human." % (pid, g.get("id")))
            if g.get("kind") == "auto" and not g.get("command"):
                errors.append("%s/%s: una compuerta auto necesita `command`." % (pid, g.get("id")))
            if g.get("approved_by") and not g.get("approved_at"):
                errors.append("%s/%s: falta `approved_at`." % (pid, g.get("id")))
        if st == "closed":
            if not (p.get("closed_by") and p.get("closed_at")):
                errors.append("%s está cerrada sin `closed_by` y `closed_at`." % pid)
            open_tasks = [t["id"] for t in p["tasks"] if t.get("status") != "done"]
            if open_tasks:
                errors.append("%s está cerrada con tareas abiertas: %s." % (pid, ", ".join(open_tasks)))
            failed = [g["id"] for g in p["gates"] if not gate_passed(g)]
            if failed:
                errors.append("%s está cerrada con compuertas sin cumplir: %s." % (pid, ", ".join(failed)))

    if not active(state) and not all(p["status"] == "closed" for p in phases):
        errors.append("No hay ninguna fase en curso y quedan fases sin cerrar.")

    for i, e in enumerate(state.get("exceptions", [])):
        where = "exceptions[%d]" % i
        if e.get("phase") not in graph:
            errors.append("%s: la fase %r no existe." % (where, e.get("phase")))
        for key in ("paths", "reason", "approved_by", "date"):
            if not e.get(key):
                errors.append("%s: falta `%s`." % (where, key))
    return errors


# ---------- view ----------

def render(state):
    lines = [
        "# Estado del proyecto",
        "",
        "<!-- Generado desde docs/state.json con plugins/guia-web/scripts/state.py render. No editar a mano. -->",
        "",
    ]
    act = active(state)
    cur = ", ".join("%s · %s" % (p["number"], p["name"]) for p in act) or "todas cerradas"
    lines += ["**Fase actual:** " + cur, ""]

    lines += ["## Decisiones tomadas", "", "| Fecha | Decisión | Quién |", "|---|---|---|"]
    for d in state.get("decisions", []):
        lines.append("| %s | %s | %s |" % (d.get("date", ""), d.get("decision", ""), d.get("by", "")))
    lines.append("")

    lines += ["## Tareas de la fase actual", ""]
    for p in act:
        if len(act) > 1:
            lines.append("**%s · %s**" % (p["number"], p["name"]))
        for t in p["tasks"]:
            mark = "x" if t["status"] == "done" else " "
            extra = " (%s, %s)" % (t["done_by"], t["done_at"]) if t["status"] == "done" else ""
            if t.get("decision"):
                extra = ": %s%s" % (t["decision"], extra)
            lines.append("- [%s] %s%s" % (mark, t["title"], extra))
        for g in p["gates"]:
            mark = "x" if gate_passed(g) else " "
            label = g.get("command") or g.get("description")
            lines.append("- [%s] Compuerta: %s" % (mark, label))
    lines.append("")

    lines += ["## Grafo de fases", "", "| Fase | Estado | Requiere |", "|---|---|---|"]
    for p in state["phases"]:
        lines.append("| %s · %s (`%s`) | %s | %s |" % (
            p["number"], p["name"], p["id"], STATUS_ES[p["status"]], ", ".join(p["requires"]) or "—"))
    lines.append("")

    lines += ["## Anotado para fases siguientes", ""]
    backlog = state.get("backlog", [])
    lines += ["- %s · %s (%s)" % (b.get("phase", ""), b.get("note", ""), b.get("date", "")) for b in backlog] or ["_(nada)_"]
    lines.append("")

    lines += ["## Excepciones aprobadas", ""]
    exc = state.get("exceptions", [])
    lines += ["- %s · %s: %s (%s, %s)" % (e.get("phase"), ", ".join(e.get("paths", [])), e.get("reason"), e.get("approved_by"), e.get("date")) for e in exc] or ["_(ninguna)_"]
    lines.append("")

    lines += ["## Fases cerradas", ""]
    closed = [p for p in state["phases"] if p["status"] == "closed"]
    lines += ["- %s · %s: %s, %s" % (p["number"], p["name"], p["closed_at"], p["closed_by"]) for p in closed] or ["_(ninguna)_"]
    lines.append("")
    return "\n".join(lines)


def write_view(root, state):
    with open(os.path.join(root, VIEW_REL), "w", encoding="utf-8") as f:
        f.write(render(state))


# ---------- path ownership ----------

def owners(state, rel):
    return [p for p in state["phases"] if matches(rel, p["paths"])]


def check_path(state, rel, branch):
    """Return None if `rel` may be edited, otherwise the reason it can't."""
    if rel == VIEW_REL:
        return "docs/ESTADO.md se genera solo: cambiá docs/state.json (o usá state.py) y se vuelve a armar."
    if matches(rel, state.get("always_allowed", [])):
        return None
    m = BRANCH_RE.match(branch or "")
    branch_n = int(m.group(1)) if m else None
    graph = by_id(state)

    # Phases that may touch this file: active owners plus approved exceptions.
    allowed = [p for p in owners(state, rel) if p["status"] == "in_progress"]
    for e in state.get("exceptions", []):
        if e.get("approved_by") and e.get("phase") in graph and matches(rel, e.get("paths", [])):
            allowed.append(graph[e["phase"]])
    if allowed:
        if branch_n in [p["number"] for p in allowed]:
            return None
        want = " o ".join("fase-%s/…" % p["number"] for p in allowed)
        return "%s es de la fase %s; trabajalo en una rama %s (rama actual: %s)." % (
            rel, ", ".join(p["id"] for p in allowed), want, branch or "desconocida")

    own = owners(state, rel)
    cur = ", ".join("%s (%s)" % (p["id"], p["number"]) for p in active(state)) or "ninguna"
    if not own:
        return ("%s no pertenece a ninguna fase en docs/state.json. Fase en curso: %s. "
                "Si tiene que existir, sumalo a los `paths` de una fase con OK de una persona." % (rel, cur))
    desc = ", ".join("%s (%s)" % (p["id"], STATUS_ES[p["status"]]) for p in own)
    return ("%s es de la fase %s, y la fase en curso es %s. Para tocarlo antes hace falta "
            "una excepción aprobada por una persona en `exceptions` de docs/state.json." % (rel, desc, cur))


# ---------- commands ----------

def cmd_validate(root, _args):
    errors = validate(load(root))
    for e in errors:
        print("✘ " + e)
    if not errors:
        print("✔ docs/state.json es válido.")
    return 1 if errors else 0


def cmd_render(root, args):
    state = load(root)
    errors = validate(state)
    if errors:
        print("\n".join("✘ " + e for e in errors))
        return 1
    if args.check:
        try:
            with open(os.path.join(root, VIEW_REL), encoding="utf-8") as f:
                current = f.read()
        except FileNotFoundError:
            current = ""
        if current != render(state):
            print("✘ docs/ESTADO.md no coincide con docs/state.json. Corré: python3 plugins/guia-web/scripts/state.py render")
            return 1
        print("✔ docs/ESTADO.md está al día.")
        return 0
    write_view(root, state)
    print("✔ docs/ESTADO.md actualizado.")
    return 0


def cmd_summary(root, _args):
    try:
        state = load(root)
    except (OSError, ValueError) as e:
        print("Guía del proyecto web de XXXX (plugin guia-web). No se pudo leer docs/state.json: %s" % e)
        return 0
    branch = git(root, "branch", "--show-current")
    errors = validate(state)
    act = active(state)
    print("Guía del proyecto web de XXXX (plugin guia-web).")
    print("Fase en curso: %s." % (", ".join("%s · %s (`%s`)" % (p["number"], p["name"], p["id"]) for p in act) or "ninguna"))
    hint = ""
    m = BRANCH_RE.match(branch)
    if branch == "main":
        hint = " (es main: para trabajar hay que crear una rama fase-N/descripcion)"
    elif not m:
        hint = " (no es una rama fase-N/…: los archivos de una fase no se pueden editar desde acá)"
    elif int(m.group(1)) not in [p["number"] for p in act]:
        hint = " (la fase %s no está en curso)" % m.group(1)
    print("Rama actual: %s%s." % (branch or "desconocida", hint))
    print("Tareas abiertas de la fase:")
    pend = ["- [ ] %s" % t["title"] for p in act for t in p["tasks"] if t["status"] != "done"]
    print("\n".join(pend[:8]) or "  (ninguna)")
    if errors:
        print("ATENCIÓN: docs/state.json tiene errores (%s). Arreglalos antes de seguir." % "; ".join(errors))
    print("Las fases son estrictas: solo se editan los archivos de la fase en curso (docs/state.json), "
          "salvo excepción aprobada por una persona. Cada pedido sigue docs/PLAN.md (skill \"tarea\"); "
          "las reglas de docs/guardrails/seguridad.md no se saltean.")
    print("Al saludar a la persona, contale en una o dos líneas en qué fase está el proyecto y qué tareas siguen abiertas.")
    return 0


def cmd_files_outside(root, args):
    state = load(root)
    branch = git(root, "branch", "--show-current")
    base = git(root, "merge-base", args.base, "HEAD") or args.base
    changed = set(filter(None, git(root, "diff", "--name-only", base).splitlines()))
    changed |= set(filter(None, git(root, "ls-files", "--others", "--exclude-standard").splitlines()))
    bad = [(f, check_path(state, f, branch)) for f in sorted(changed)]
    bad = [(f, r) for f, r in bad if r and f != VIEW_REL]
    for f, r in bad:
        print("✘ " + r)
    if not bad:
        print("✔ Todos los archivos cambiados (%d) son de la fase en curso o están permitidos." % len(changed))
    return 1 if bad else 0


def find_item(phase, key, item_id):
    for it in phase[key]:
        if it["id"] == item_id:
            return it
    raise SystemExit("No existe %r en %s de %s." % (item_id, key, phase["id"]))


def get_phase(state, pid):
    graph = by_id(state)
    if pid not in graph:
        raise SystemExit("No existe la fase %r." % pid)
    return graph[pid]


def commit(root, state):
    errors = validate(state)
    if errors:
        print("\n".join("✘ " + e for e in errors))
        return 1
    save(root, state)
    write_view(root, state)
    print("✔ docs/state.json y docs/ESTADO.md actualizados.")
    return 0


def cmd_task(root, args):
    state = load(root)
    p = get_phase(state, args.phase)
    if p["status"] != "in_progress":
        print("✘ %s no está en curso." % p["id"])
        return 1
    t = find_item(p, "tasks", args.task)
    t.update(status="done", done_by=args.by, done_at=today())
    if args.decision:
        t["decision"] = args.decision
        state.setdefault("decisions", []).append({"date": today(), "decision": "%s: %s" % (t["title"], args.decision), "by": args.by})
    return commit(root, state)


def cmd_gate(root, args):
    state = load(root)
    p = get_phase(state, args.phase)
    if p["status"] != "in_progress":
        print("✘ %s no está en curso." % p["id"])
        return 1
    g = find_item(p, "gates", args.gate)
    if g["kind"] == "human":
        if args.result != "pass":
            g.pop("approved_by", None)
            g.pop("approved_at", None)
        elif not args.by:
            print("✘ Una compuerta humana necesita --by con el nombre de quien la aprobó.")
            return 1
        else:
            g.update(approved_by=args.by, approved_at=today())
    g.update(result=args.result, evidence=args.evidence, checked_at=today())
    return commit(root, state)


def cmd_close(root, args):
    state = load(root)
    p = get_phase(state, args.phase)
    if p["status"] != "in_progress":
        print("✘ %s no está en curso." % p["id"])
        return 1
    missing = ["tarea " + t["id"] for t in p["tasks"] if t.get("status") != "done"]
    missing += ["compuerta " + g["id"] for g in p["gates"] if not gate_passed(g)]
    if missing:
        print("✘ No se puede cerrar %s. Falta: %s." % (p["id"], ", ".join(missing)))
        return 1
    p.update(status="closed", closed_by=args.by, closed_at=today())
    unlocked = []
    for q in state["phases"]:
        if q["status"] == "locked" and q["requires"] and all(by_id(state)[r]["status"] == "closed" for r in q["requires"]):
            q["status"] = "in_progress"
            unlocked.append(q["id"])
    rc = commit(root, state)
    if rc == 0:
        print("Fase %s cerrada. Pasan a en curso: %s." % (p["id"], ", ".join(unlocked) or "ninguna"))
    return rc


def hook_input():
    try:
        return json.load(sys.stdin)
    except ValueError:
        return {}


def hook_target(data):
    ti = data.get("tool_input") or {}
    path = ti.get("file_path") or ti.get("notebook_path")
    if not path:
        return None, None
    if not os.path.isabs(path):
        path = os.path.join(data.get("cwd") or os.getcwd(), path)
    root = find_root(os.path.dirname(path))
    if not root or not os.path.exists(os.path.join(root, STATE_REL)):
        return None, None
    rel = os.path.relpath(os.path.realpath(path), os.path.realpath(root))
    if rel.startswith(".."):
        return None, None
    return root, rel.replace(os.sep, "/")


def cmd_guard(_root, _args):
    data = hook_input()
    if data.get("tool_name") not in ("Edit", "Write", "MultiEdit", "NotebookEdit"):
        return 0
    root, rel = hook_target(data)
    if not root:
        return 0
    try:
        state = load(root)
    except (OSError, ValueError) as e:
        if rel == STATE_REL:
            return 0
        sys.stderr.write("Bloqueado por la guía de fases: docs/state.json no se puede leer (%s). Arreglalo primero.\n" % e)
        return 2
    if rel != STATE_REL and validate(state):
        sys.stderr.write("Bloqueado por la guía de fases: docs/state.json tiene errores. Corré state.py validate y arreglalo primero.\n")
        return 2
    reason = check_path(state, rel, git(root, "branch", "--show-current"))
    if reason:
        sys.stderr.write("Bloqueado por la guía de fases: %s\n" % reason)
        return 2
    return 0


def cmd_post_edit(_root, _args):
    data = hook_input()
    root, rel = hook_target(data)
    if rel != STATE_REL:
        return 0
    try:
        state = load(root)
    except (OSError, ValueError) as e:
        sys.stderr.write("docs/state.json quedó con JSON inválido: %s. Corregilo ya.\n" % e)
        return 2
    errors = validate(state)
    if errors:
        sys.stderr.write("docs/state.json quedó en un estado inválido. Deshacé o corregí el cambio:\n" + "\n".join("- " + e for e in errors) + "\n")
        return 2
    write_view(root, state)
    return 0


def main():
    ap = argparse.ArgumentParser(description="Grafo de fases del proyecto.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("validate")
    r = sub.add_parser("render")
    r.add_argument("--check", action="store_true")
    sub.add_parser("summary")
    fo = sub.add_parser("files-outside")
    fo.add_argument("base", nargs="?", default="main")
    t = sub.add_parser("task")
    t.add_argument("phase")
    t.add_argument("task")
    t.add_argument("--by", required=True)
    t.add_argument("--decision")
    g = sub.add_parser("gate")
    g.add_argument("phase")
    g.add_argument("gate")
    g.add_argument("--result", choices=("pass", "fail"), required=True)
    g.add_argument("--evidence", required=True)
    g.add_argument("--by")
    c = sub.add_parser("close")
    c.add_argument("phase")
    c.add_argument("--by", required=True)
    sub.add_parser("guard")
    sub.add_parser("post-edit")
    args = ap.parse_args()

    handlers = {
        "validate": cmd_validate, "render": cmd_render, "summary": cmd_summary,
        "files-outside": cmd_files_outside, "task": cmd_task, "gate": cmd_gate,
        "close": cmd_close, "guard": cmd_guard, "post-edit": cmd_post_edit,
    }
    if args.cmd in ("guard", "post-edit"):
        return handlers[args.cmd](None, args)
    start = os.environ.get("CLAUDE_PROJECT_DIR") if args.cmd == "summary" else None
    root = find_root(start or os.getcwd())
    if not root:
        print("No estoy dentro del repo.")
        return 0 if args.cmd == "summary" else 1
    return handlers[args.cmd](root, args)


if __name__ == "__main__":
    sys.exit(main())
