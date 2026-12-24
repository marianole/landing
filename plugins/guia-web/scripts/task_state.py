#!/usr/bin/env python3
"""Strict phase graph for each request (skill `tarea`).

The graph (nodes, allowed edges, rules) lives in plugins/guia-web/graph.json.
The state of the request in progress lives in .claude/task-state.json, at the root
of each checkout (not committed). Only this script writes it.

Usage (from the repo root):
  task_state.py start "<request>" --size small|large
  task_state.py move <phase> --reason "<why>" [--approved-by NAME] [--size small|large]
  task_state.py verify-result --result pass|fail --evidence "<summary>"
  task_state.py audit [--record]        check the trail against the graph (phase-auditor)
  task_state.py finish --pr <url>       close the request once the PR is open
  task_state.py abandon --reason "<why>"
  task_state.py note-confusion --topic "<short label>" [--phase <id>]
                                        the person did not understand something (label only)
  task_state.py metrics [--format markdown|json]   how the request went (for the PR body)
  task_state.py status                  one-line summary (hooks)
  task_state.py check-graph             graph.json is valid and matches the diagram in skills/tarea
  task_state.py guard                   PreToolUse hook (hook JSON on stdin)

Only the standard library is used (Python 3.9+).
"""
import argparse
import datetime
import json
import os
import re
import shlex
import subprocess
import sys

PLUGIN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GRAPH_PATH = os.path.join(PLUGIN, "graph.json")
SKILL_PATH = os.path.join(PLUGIN, "skills", "tarea", "SKILL.md")
STATE_REL = ".claude/task-state.json"
SCRIPT_REL = "plugins/guia-web/scripts/task_state.py"
COMMIT_RE = re.compile(r"\b(git(\s+-[cC]\s+\S+)*\s+commit|gh\s+pr\s+create)\b")
PR_BASE_RE = re.compile(r"\bgh\s+pr\s+(create|edit)\b")
PR_BASE = "main"


# ---------- helpers ----------

def now():
    return datetime.datetime.now().replace(microsecond=0).isoformat()


def git(root, *args):
    try:
        out = subprocess.run(["git", "-C", root, *args], capture_output=True, text=True, check=False)
        return out.stdout.strip() if out.returncode == 0 else ""
    except OSError:
        return ""


def find_root(start):
    d = os.path.abspath(start or os.getcwd())
    while d and not os.path.isdir(d):
        d = os.path.dirname(d)
    return git(d, "rev-parse", "--show-toplevel") or None


def load_graph():
    with open(GRAPH_PATH, encoding="utf-8") as f:
        return json.load(f)


def nodes(graph):
    return {n["id"]: n for n in graph["nodes"]}


def label(graph, pid):
    n = nodes(graph).get(pid)
    return "%s %s %s" % ("①②③④⑤⑥⑦⑧⑨"[n["number"] - 1], n["emoji"], n["label"]) if n else str(pid)


def edge(graph, frm, to):
    for e in graph["edges"]:
        if e["from"] == frm and e["to"] == to:
            return e
    for e in graph.get("from_any", []):
        if e["to"] == to:
            return e
    return None


def state_path(root):
    return os.path.join(root, STATE_REL)


def load_state(root):
    try:
        with open(state_path(root), encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return None


def save_state(root, st):
    os.makedirs(os.path.dirname(state_path(root)), exist_ok=True)
    tmp = state_path(root) + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, state_path(root))


def active(st):
    return st is not None and not st.get("done")


def since_last(history, phase):
    """Entries after the last arrival to `phase` (all of them if it never happened)."""
    for i in range(len(history) - 1, -1, -1):
        if history[i]["to"] == phase:
            return history[i + 1:]
    return history


def fail(msg):
    print("✘ " + msg)
    return 1


# ---------- graph checks ----------

def check_graph(graph, skill_text=None):
    errors = []
    ids = [n["id"] for n in graph.get("nodes", [])]
    if len(ids) != len(set(ids)):
        errors.append("Hay nodos con id repetido.")
    for key in ("start", "end"):
        if graph.get(key) not in ids:
            errors.append("`%s` apunta a un nodo que no existe." % key)
    for e in graph.get("edges", []) + graph.get("from_any", []):
        for k in ("from", "to"):
            if k in e and e[k] not in ids:
                errors.append("La arista %s → %s usa un nodo que no existe." % (e.get("from", "*"), e.get("to")))
    for pid in graph.get("rules", {}).get("edit_phases", []) + graph.get("rules", {}).get("commit_phases", []):
        if pid not in ids:
            errors.append("`rules` nombra el nodo %r, que no existe." % pid)
    # Every node is reachable from start, and end is reachable from every node.
    out = {i: set() for i in ids}
    for e in graph.get("edges", []):
        if e.get("from") in out:
            out[e["from"]].add(e["to"])
    seen, todo = set(), [graph.get("start")]
    while todo:
        x = todo.pop()
        if x in seen or x not in out:
            continue
        seen.add(x)
        todo.extend(out[x])
    for i in ids:
        if i not in seen:
            errors.append("El nodo %s no se alcanza desde %s." % (i, graph.get("start")))
    if skill_text is not None:
        mer = {n["mermaid"]: n["id"] for n in graph["nodes"]}
        block = re.search(r"```mermaid\n(.*?)```", skill_text, re.S)
        if not block:
            errors.append("skills/tarea/SKILL.md no tiene el diagrama mermaid.")
        else:
            drawn = set()
            for a, b in re.findall(r"^\s*(E\d)\s*-->\s*(E\d)\s*:", block.group(1), re.M):
                drawn.add((mer.get(a), mer.get(b)))
            defined = {(e["from"], e["to"]) for e in graph["edges"]}
            for a, b in sorted(defined - drawn):
                errors.append("La arista %s → %s está en graph.json pero no en el diagrama." % (a, b))
            for a, b in sorted(drawn - defined):
                errors.append("La arista %s → %s está en el diagrama pero no en graph.json." % (a, b))
    return errors


def audit(graph, st, branch):
    """Return the list of problems with the trail of a request."""
    problems = []
    hist = st.get("history", [])
    if not hist or hist[0].get("from") is not None or hist[0].get("to") != graph["start"]:
        problems.append("El recorrido no empieza en %s." % label(graph, graph["start"]))
    for i in range(1, len(hist)):
        prev, cur = hist[i - 1], hist[i]
        if cur.get("from") != prev.get("to"):
            problems.append("Paso %d: sale de %s pero el anterior terminó en %s." % (i, cur.get("from"), prev.get("to")))
        e = edge(graph, cur.get("from"), cur.get("to"))
        if not e:
            problems.append("Paso %d: %s → %s no es un salto del grafo." % (i, cur.get("from"), cur.get("to")))
            continue
        if not cur.get("reason"):
            problems.append("Paso %d: falta el motivo del salto." % i)
        req = e.get("requires", [])
        if "approval_if_large" in req and cur.get("size") == "large" and not cur.get("approved_by"):
            problems.append("Paso %d: se pasó a %s sin el OK de una persona en un pedido grande." % (i, label(graph, "build")))
        if "verify_pass" in req and (cur.get("verify") or {}).get("result") != "pass":
            problems.append("Paso %d: se pasó a %s sin la verificación en ✔." % (i, label(graph, "deliver")))
        mx = e.get("max_since_propose")
        if mx:
            loops = [h for h in since_last(hist[:i + 1], "propose") if h.get("from") == cur["from"] and h.get("to") == cur["to"]]
            if len(loops) > mx:
                problems.append("Paso %d: %s → %s se repitió más de %d veces sin volver a %s." % (
                    i, cur["from"], cur["to"], mx, label(graph, "propose")))
    if st.get("phase") != (hist[-1]["to"] if hist else None):
        problems.append("La fase actual no coincide con el último paso del recorrido.")
    if st.get("phase") in ("build", "verify", "deliver"):
        if branch == "main":
            problems.append("El pedido está en %s pero la rama es main." % label(graph, st["phase"]))
        elif st.get("branch") and branch and st["branch"] != branch:
            problems.append("El pedido es de la rama %s pero estás en %s." % (st["branch"], branch))
    if st.get("phase") == "deliver" and (st.get("verify") or {}).get("result") != "pass":
        problems.append("Estás en %s sin una verificación en ✔ registrada." % label(graph, "deliver"))
    return problems


# ---------- commands ----------

def cmd_start(root, graph, args):
    st = load_state(root)
    if active(st):
        return fail("Ya hay un pedido en curso (%s, en %s). Si la persona cambió lo que quiere: "
                    "`move understand --reason …`; si se deja: `abandon --reason …`." % (st["request"], label(graph, st["phase"])))
    st = {
        "version": 1,
        "request": args.request,
        "size": args.size,
        "branch": None,
        "phase": graph["start"],
        "started_at": now(),
        "verify": None,
        "audit": None,
        "done": False,
        "history": [{"from": None, "to": graph["start"], "reason": "pedido nuevo", "at": now(), "size": args.size}],
    }
    save_state(root, st)
    print("✔ Pedido en %s." % label(graph, st["phase"]))
    return 0


def cmd_move(root, graph, args):
    st = load_state(root)
    if not active(st):
        return fail("No hay un pedido en curso. Empezá con `start`.")
    frm, to = st["phase"], args.phase
    if to not in nodes(graph):
        return fail("No existe la fase %r. Fases: %s." % (to, ", ".join(nodes(graph))))
    e = edge(graph, frm, to)
    if not e:
        allowed = [x["to"] for x in graph["edges"] if x["from"] == frm] + [x["to"] for x in graph.get("from_any", [])]
        return fail("%s → %s no es un salto del grafo. Desde %s se puede ir a: %s." % (
            label(graph, frm), label(graph, to), label(graph, frm), ", ".join(label(graph, a) for a in allowed)))
    if args.size:
        if frm not in ("understand", "explore", "propose") and to != "understand":
            return fail("El tamaño se define antes de construir (en ①, ② o ③).")
        st["size"] = args.size
    entry = {"from": frm, "to": to, "reason": args.reason, "at": now(), "size": st["size"]}
    req = e.get("requires", [])
    if "approval_if_large" in req:
        if st["size"] == "large" and not args.approved_by:
            return fail("Es un pedido grande: para pasar a %s hace falta el OK de la persona en el chat. "
                        "Con ese OK: `move build --approved-by \"<nombre>\" --reason …`." % label(graph, "build"))
        if args.approved_by:
            entry["approved_by"] = args.approved_by
    if "verify_pass" in req:
        if (st.get("verify") or {}).get("result") != "pass":
            return fail("Para pasar a %s la verificación tiene que dar ✔ (`verify-result --result pass …`)." % label(graph, "deliver"))
        entry["verify"] = st["verify"]
    mx = e.get("max_since_propose")
    if mx:
        loops = [h for h in since_last(st["history"], "propose") if h["from"] == frm and h["to"] == to]
        if len(loops) >= mx:
            return fail("Ya se volvió %d veces de %s a %s. No sigas probando: andá a %s y contale a la persona qué falla." % (
                mx, label(graph, frm), label(graph, to), label(graph, "propose")))
    if to in ("build", "verify", "propose", "understand"):
        st["verify"] = None
        st["audit"] = None
    if to == "build":
        branch = git(root, "branch", "--show-current")
        st["branch"] = st.get("branch") or (branch if branch and branch != "main" else None)
    st["phase"] = to
    st["history"].append(entry)
    save_state(root, st)
    print("✔ %s → %s." % (label(graph, frm), label(graph, to)))
    if to == "build" and not st.get("branch"):
        print("Ojo: estás en main. Creá la rama del plan antes de editar; el hook no deja editar en main.")
    return 0


def cmd_verify_result(root, graph, args):
    st = load_state(root)
    if not active(st) or st["phase"] != "verify":
        return fail("El resultado de la verificación se registra en %s." % label(graph, "verify"))
    st["verify"] = {"result": args.result, "evidence": args.evidence, "at": now()}
    st.setdefault("verify_log", []).append({"result": args.result, "at": st["verify"]["at"]})
    save_state(root, st)
    print("✔ Verificación registrada: %s." % ("✔" if args.result == "pass" else "✘"))
    return 0


def cmd_audit(root, graph, args):
    st = load_state(root)
    if st is None:
        return fail("No hay ningún pedido registrado en %s." % STATE_REL)
    branch = git(root, "branch", "--show-current")
    problems = audit(graph, st, branch)
    if st.get("phase") == "deliver":
        base = git(root, "merge-base", "main", "HEAD") or "main"
        changed = git(root, "diff", "--name-only", base) or git(root, "status", "--porcelain")
        if not changed:
            problems.append("No hay cambios para entregar en esta rama.")
    print("Pedido: %s" % st.get("request"))
    print("Fase: %s · tamaño: %s · rama: %s" % (label(graph, st.get("phase")), st.get("size"), st.get("branch") or branch))
    print("Recorrido: " + " → ".join(label(graph, h["to"]) for h in st.get("history", [])))
    for p in problems:
        print("✘ " + p)
    if not problems:
        print("✔ El recorrido respeta el grafo.")
    if args.record:
        if not active(st) or st["phase"] != "deliver":
            return fail("La auditoría se registra en %s." % label(graph, "deliver"))
        st["audit"] = {"result": "fail" if problems else "pass", "problems": problems, "at": now()}
        save_state(root, st)
        print("Auditoría registrada: %s." % ("✘" if problems else "✔"))
    return 1 if problems else 0


def cmd_finish(root, graph, args):
    st = load_state(root)
    if not active(st) or st["phase"] != graph["end"]:
        return fail("Un pedido se termina desde %s." % label(graph, graph["end"]))
    if (st.get("audit") or {}).get("result") != "pass":
        return fail("Falta la auditoría en ✔ (agente guia-web:phase-auditor).")
    st.update(done=True, finished_at=now(), pr=args.pr)
    st["history"].append({"from": st["phase"], "to": None, "reason": "PR abierto", "at": now()})
    save_state(root, st)
    print("✔ Pedido terminado.")
    return 0


def cmd_abandon(root, graph, args):
    st = load_state(root)
    if not active(st):
        return fail("No hay un pedido en curso.")
    st.update(done=True, abandoned=True, finished_at=now())
    st["history"].append({"from": st["phase"], "to": None, "reason": args.reason, "at": now()})
    save_state(root, st)
    print("✔ Pedido dejado de lado.")
    return 0

TOPIC_MAX = 60
REASON_MAX = 80


def one_line(text, limit):
    """Collapse whitespace (newlines included) and truncate to `limit` chars."""
    text = " ".join(str(text or "").split())
    return text if len(text) <= limit else text[:limit - 1].rstrip() + "…"


def cmd_note_confusion(root, graph, args):
    st = load_state(root)
    if not active(st):
        return fail("No hay un pedido en curso.")
    topic = one_line(args.topic, TOPIC_MAX)
    if not topic:
        return fail("El tema no puede estar vacío.")
    phase = args.phase or st["phase"]
    if phase not in nodes(graph):
        return fail("No existe la fase %r. Fases: %s." % (phase, ", ".join(nodes(graph))))
    st.setdefault("confusions", []).append({"topic": topic, "phase": phase, "at": now()})
    save_state(root, st)
    print("✔ Anotado.")
    return 0


def parse_time(value):
    try:
        return datetime.datetime.fromisoformat(value) if value else None
    except (TypeError, ValueError):
        return None


def duration(seconds):
    if seconds is None:
        return "n/a"
    minutes = int(seconds // 60)
    if minutes < 1:
        return "<1m"
    hours, minutes = divmod(minutes, 60)
    days, hours = divmod(hours, 24)
    if days:
        return "%dd %02dh %02dm" % (days, hours, minutes)
    return "%dh %02dm" % (hours, minutes) if hours else "%dm" % minutes


def compute_metrics(graph, st, current=None):
    """Counts and times of a request, from its recorded history (no free text but reasons)."""
    current = current or datetime.datetime.now().replace(microsecond=0)
    hist = st.get("history", [])
    end = parse_time(st.get("finished_at")) or current
    start = parse_time(st.get("started_at")) or (parse_time(hist[0].get("at")) if hist else None)

    def count(frm, to):
        return sum(1 for h in hist if h.get("from") == frm and h.get("to") == to)

    phase_seconds, phase_visits = {}, {}
    for i, h in enumerate(hist):
        pid = h.get("to")
        if pid is None:
            continue
        phase_visits[pid] = phase_visits.get(pid, 0) + 1
        t0 = parse_time(h.get("at"))
        t1 = parse_time(hist[i + 1].get("at")) if i + 1 < len(hist) else end
        if t0 and t1:
            phase_seconds[pid] = phase_seconds.get(pid, 0) + max(0, (t1 - t0).total_seconds())
    order = [n["id"] for n in graph["nodes"]]
    per_phase = [
        {"phase": pid, "visits": phase_visits[pid], "seconds": phase_seconds.get(pid)}
        for pid in order + sorted(set(phase_visits) - set(order)) if pid in phase_visits
    ]
    vlog = st.get("verify_log", [])
    restarts = sum(1 for h in hist[1:] if h.get("to") == "understand" and h.get("from") not in (None, "explore"))
    return {
        "size": st.get("size"),
        "done": bool(st.get("done")),
        "abandoned": bool(st.get("abandoned")),
        "total_seconds": (end - start).total_seconds() if start else None,
        "per_phase": per_phase,
        "plan_revisions": count("propose", "propose"),
        "missing_info": count("explore", "understand"),
        "request_changed": restarts,
        "verify_to_build": count("verify", "build"),
        "deliver_to_build": count("deliver", "build"),
        "plan_changes": count("build", "propose") + count("verify", "propose"),
        "verify_runs": len(vlog),
        "verify_fails": sum(1 for v in vlog if v.get("result") == "fail"),
        "approved": any(h.get("approved_by") for h in hist),
        "confusions": [{"topic": one_line(c.get("topic"), TOPIC_MAX), "phase": c.get("phase")}
                       for c in st.get("confusions", [])],
        "timeline": [
            {"at": h.get("at"), "from": h.get("from"), "to": h.get("to"), "reason": one_line(h.get("reason"), REASON_MAX)}
            for h in hist
        ],
    }


def html_text(text):
    return str(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def render_metrics(m):
    out = ["<details>", "<summary>guia-web metrics</summary>", ""]
    status = "abandoned" if m["abandoned"] else ("finished" if m["done"] else "in progress")
    out.append("- Size: %s · status: %s · plan approved: %s" % (m["size"], status, "yes" if m["approved"] else "no"))
    out.append("- Total time: %s" % duration(m["total_seconds"]))
    if m["per_phase"]:
        out.append("- Time per phase: " + " · ".join(
            "%s %s%s" % (p["phase"], duration(p["seconds"]), " (×%d)" % p["visits"] if p["visits"] > 1 else "")
            for p in m["per_phase"]))
    out.append("- Plan revisions (propose → propose): %d" % m["plan_revisions"])
    out.append("- Missing info from the person (explore → understand): %d" % m["missing_info"])
    out.append("- Request changed midway (→ understand): %d" % m["request_changed"])
    out.append("- Build ↔ verify loops (verify → build): %d" % m["verify_to_build"])
    out.append("- PR change requests (deliver → build): %d" % m["deliver_to_build"])
    out.append("- Plan changes (build/verify → propose): %d" % m["plan_changes"])
    out.append("- Verify runs: %d · failed: %d" % (m["verify_runs"], m["verify_fails"]))
    out.append("- Confusion notes: %d" % len(m["confusions"]))
    for c in m["confusions"]:
        out.append("  - %s (%s)" % (html_text(c["topic"]), c["phase"]))
    out.append("")
    out.append("Timeline:")
    out.append("")
    for t in m["timeline"]:
        at = (t["at"] or "")[11:16] or "--:--"
        out.append("- %s %s → %s: %s" % (at, t["from"] or "start", t["to"] or "end", html_text(t["reason"])))
    out.extend(["", "</details>"])
    return "\n".join(out)


def cmd_metrics(root, graph, args):
    st = load_state(root)
    if st is None:
        return fail("No hay ningún pedido registrado en %s." % STATE_REL)
    m = compute_metrics(graph, st)
    if args.format == "json":
        print(json.dumps(m, ensure_ascii=False, indent=2))
    else:
        print(render_metrics(m))
    return 0


def cmd_status(root, graph, _args):
    st = load_state(root) if root else None
    if not active(st):
        print("[guia-web] No hay un pedido en curso. Si este mensaje pide hacer o cambiar algo, empezá con "
              "`python3 -I %s start \"<pedido>\" --size small|large`: sin eso no se puede editar nada." % SCRIPT_REL)
        return 0
    n = st["phase"]
    outs = [label(graph, e["to"]) for e in graph["edges"] if e["from"] == n]
    extra = ""
    if st.get("verify"):
        extra = " Verificación: %s." % ("✔" if st["verify"]["result"] == "pass" else "✘")
    print("[guia-web] Pedido en curso: \"%s\" (%s). Fase: %s.%s Saltos posibles: %s. "
          "Solo se edita en %s; commit y PR solo en %s con la auditoría en ✔." % (
              st["request"], "grande" if st["size"] == "large" else "chico", label(graph, n), extra,
              ", ".join(outs) or "ninguno", label(graph, "build"), label(graph, "deliver")))
    return 0


def cmd_check_graph(_root, graph, _args):
    try:
        with open(SKILL_PATH, encoding="utf-8") as f:
            skill = f.read()
    except OSError:
        skill = None
    errors = check_graph(graph, skill)
    for e in errors:
        print("✘ " + e)
    if not errors:
        print("✔ graph.json es válido y coincide con el diagrama de la skill tarea.")
    return 1 if errors else 0


# ---------- hook ----------

def block(msg):
    sys.stderr.write("Bloqueado por el grafo de fases: %s\n" % msg)
    return 2


HEREDOC_OP_RE = re.compile(r"<<(-?)[ \t]*(['\"]?)([A-Za-z_]\w*)\2")
BASE_MENTION_RE = re.compile(r"--base\b|(?<![\w-])-B")
BASE_VALUE_RE = re.compile(r"(?:--base(?:=|\s+)|(?<![\w-])-B=?\s*)['\"]?([^\s'\"]*)")


def strip_heredocs(text):
    """Drop heredoc bodies (their text is input, not arguments).

    A `<<` only counts as a heredoc outside quotes (inside `$(...)` or backticks
    it counts again, as in the shell). If a delimiter never closes, nothing is
    dropped, so the whole text is still analyzed.
    """
    out, stack, pending = [], [], []
    i, n = 0, len(text)
    while i < n:
        c = text[i]
        top = stack[-1] if stack else None
        if top == "'":
            if c == "'":
                stack.pop()
            out.append(c)
            i += 1
            continue
        if c == "\\" and i + 1 < n:
            out.append(text[i:i + 2])
            i += 2
            continue
        if text.startswith("$(", i):
            stack.append("(")
            out.append("$(")
            i += 2
            continue
        if top == '"':
            if c == '"':
                stack.pop()
            elif c == "`":
                stack.append("`")
            out.append(c)
            i += 1
            continue
        # unquoted: top level, a subshell, `$(...)` or backticks
        if c in "'\"":
            stack.append(c)
        elif c == "(":
            stack.append("(")
        elif c == ")" and top == "(":
            stack.pop()
        elif c == "`":
            if top == "`":
                stack.pop()
            else:
                stack.append("`")
        elif text.startswith("<<", i) and not text.startswith("<<<", i) and (i == 0 or text[i - 1] != "<"):
            m = HEREDOC_OP_RE.match(text, i)
            if m:
                pending.append(m.group(3))
                out.append(m.group(0))
                i = m.end()
                continue
        elif c == "\n" and pending:
            j, closed = i + 1, True
            for delim in pending:
                end = re.compile(r"^[ \t]*%s[ \t]*$" % re.escape(delim), re.M).search(text, j)
                if not end:
                    closed = False
                    break
                j = end.end()
            pending = []
            out.append(c)
            i = j if closed else i + 1
            continue
        out.append(c)
        i += 1
    return "".join(out)


def pr_calls(text):
    """Each `gh pr create|edit` in text as (subcommand, [--base/-B values]).

    Expects text already prepared by pr_base_blocked (line continuations
    joined, heredoc bodies dropped). Tokenizes like a shell, quotes respected,
    so a --title that mentions "--base main" does not count. Only a bare `gh`
    token is recognized. Returns None if the text cannot be tokenized.
    """
    try:
        lex = shlex.shlex(text, posix=True, punctuation_chars=";&|()<>")
        lex.whitespace_split = True
        tokens = list(lex)
    except ValueError:
        return None
    out = []
    i = 0
    while i < len(tokens) - 2:
        if tokens[i:i + 2] == ["gh", "pr"] and tokens[i + 2] in ("create", "edit"):
            sub, bases = tokens[i + 2], []
            j = i + 3
            while j < len(tokens) and not set(tokens[j]) <= set(";&|()<>"):
                t = tokens[j]
                if t in ("--base", "-B"):
                    bases.append(tokens[j + 1] if j + 1 < len(tokens) else "")
                    j += 1
                elif t.startswith("--base="):
                    bases.append(t[len("--base="):])
                elif t.startswith("-B") and len(t) > 2:
                    bases.append(t[2:].lstrip("="))
                j += 1
            out.append((sub, bases))
            i = j
        else:
            i += 1
    return out


def pr_base_blocked(cmd):
    """True if a `gh pr create` lacks --base main, or a `gh pr edit` moves the base off main.

    Fails closed: if the command cannot be tokenized, it only passes when the
    whole text has a single base mention, it is main and nothing between the
    subcommand and it could open a quote or end the call (or, for an edit, when
    there is no base mention at all). It also blocks when the text mentions more
    `gh pr create|edit` than the calls it recognizes (a path like /usr/bin/gh,
    backticks, a mention inside quotes...).
    """
    text = strip_heredocs(cmd.replace("\\\n", " "))
    calls = pr_calls(text)
    if calls is None:
        mentions = list(BASE_MENTION_RE.finditer(text))
        if not mentions:
            return bool(re.search(r"\bgh\s+pr\s+create\b", text))
        if len(mentions) != 1 or BASE_VALUE_RE.findall(text) != [PR_BASE]:
            return True
        calls_before = [m for m in PR_BASE_RE.finditer(text) if m.end() <= mentions[0].start()]
        if len(calls_before) != 1:
            return True
        between = text[calls_before[0].end():mentions[0].start()]
        return bool(re.search(r"['\"`;&|()<>\n$]", between))
    if not calls or len(calls) != len(PR_BASE_RE.findall(text)):
        return True  # a mention that is not a recognized call: be safe
    for sub, bases in calls:
        if any(b != PR_BASE for b in bases):
            return True
        if sub == "create" and not bases:
            return True
    return False


def cmd_guard(_root, graph, _args):
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return 0
    tool = data.get("tool_name")
    ti = data.get("tool_input") or {}
    cwd = data.get("cwd") or os.getcwd()

    if tool == "Bash":
        cmd = ti.get("command") or ""
        root = find_root(cwd)
        if not root:
            return 0
        if "task-state.json" in cmd and "task_state.py" not in cmd:
            return block("el estado del pedido solo se cambia con %s." % SCRIPT_REL)
        if PR_BASE_RE.search(cmd) and pr_base_blocked(cmd):
            return block("las propuestas de cambio van siempre contra main: usá `gh pr create --base main` "
                         "(desde una rama que sale de origin/main, sin encadenar PRs) y no cambies la base a otra rama.")
        if COMMIT_RE.search(cmd):
            st = load_state(root)
            if not active(st):
                return block("no hay un pedido en curso; commit y PR van al final de un pedido, en %s." % label(graph, "deliver"))
            if st["phase"] not in graph["rules"]["commit_phases"]:
                return block("commit y PR van en %s, y el pedido está en %s." % (label(graph, "deliver"), label(graph, st["phase"])))
            if (st.get("audit") or {}).get("result") != "pass":
                return block("antes del commit, el agente guia-web:phase-auditor tiene que dar ✔ (`audit --record`).")
        return 0

    if tool not in ("Edit", "Write", "MultiEdit", "NotebookEdit"):
        return 0
    path = ti.get("file_path") or ti.get("notebook_path")
    if not path:
        return 0
    if not os.path.isabs(path):
        path = os.path.join(cwd, path)
    root = find_root(os.path.dirname(path))
    if not root or not os.path.exists(os.path.join(root, SCRIPT_REL)):
        return 0  # outside this project
    rel = os.path.relpath(os.path.realpath(path), os.path.realpath(root)).replace(os.sep, "/")
    if rel.startswith(".."):
        return 0
    if rel == STATE_REL:
        return block("el estado del pedido solo se cambia con %s." % SCRIPT_REL)
    st = load_state(root)
    if not active(st):
        return block("no hay un pedido en curso. Empezá con `python3 -I %s start \"<pedido>\" --size small|large` "
                     "y llevalo hasta %s." % (SCRIPT_REL, label(graph, "build")))
    if st["phase"] not in graph["rules"]["edit_phases"]:
        return block("el pedido está en %s y los archivos solo se cambian en %s." % (label(graph, st["phase"]), label(graph, "build")))
    branch = git(root, "branch", "--show-current")
    if branch == "main":
        return block("no se edita en main: creá la rama del plan primero.")
    if st.get("branch") and branch and st["branch"] != branch:
        return block("el pedido es de la rama %s y estás en %s." % (st["branch"], branch))
    return 0


def main():
    ap = argparse.ArgumentParser(description="Grafo de fases de cada pedido.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("start")
    s.add_argument("request")
    s.add_argument("--size", choices=("small", "large"), required=True)
    m = sub.add_parser("move")
    m.add_argument("phase")
    m.add_argument("--reason", required=True)
    m.add_argument("--approved-by")
    m.add_argument("--size", choices=("small", "large"))
    v = sub.add_parser("verify-result")
    v.add_argument("--result", choices=("pass", "fail"), required=True)
    v.add_argument("--evidence", required=True)
    a = sub.add_parser("audit")
    a.add_argument("--record", action="store_true")
    f = sub.add_parser("finish")
    f.add_argument("--pr", required=True)
    ab = sub.add_parser("abandon")
    ab.add_argument("--reason", required=True)
    nc = sub.add_parser("note-confusion")
    nc.add_argument("--topic", required=True)
    nc.add_argument("--phase")
    mt = sub.add_parser("metrics")
    mt.add_argument("--format", choices=("markdown", "json"), default="markdown")
    sub.add_parser("status")
    sub.add_parser("check-graph")
    sub.add_parser("guard")
    args = ap.parse_args()

    graph = load_graph()
    handlers = {
        "start": cmd_start, "move": cmd_move, "verify-result": cmd_verify_result,
        "audit": cmd_audit, "finish": cmd_finish, "abandon": cmd_abandon,
        "status": cmd_status, "check-graph": cmd_check_graph, "guard": cmd_guard,
        "note-confusion": cmd_note_confusion, "metrics": cmd_metrics,
    }
    if args.cmd in ("guard", "check-graph"):
        return handlers[args.cmd](None, graph, args)
    start = os.environ.get("CLAUDE_PROJECT_DIR") if args.cmd == "status" else None
    root = find_root(start or os.getcwd())
    if not root and args.cmd != "status":
        return fail("No estoy dentro del repo.")
    return handlers[args.cmd](root, graph, args)


if __name__ == "__main__":
    sys.exit(main())
