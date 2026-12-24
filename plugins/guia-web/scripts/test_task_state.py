"""Tests for task_state.py note-confusion and metrics.

Run from the repo root: python3 -I -m unittest discover -s plugins/guia-web/scripts -p "test_*.py"
Each test runs the script inside a throwaway git repo, so the real request is never touched.
"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "task_state.py")


class TaskStateMetricsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = self.tmp.name
        subprocess.run(["git", "init", "-q", "-b", "metrics-test", self.root], check=True)

    def tearDown(self):
        self.tmp.cleanup()

    def run_script(self, *args, ok=True):
        out = subprocess.run([sys.executable, "-I", SCRIPT, *args], cwd=self.root,
                             capture_output=True, text=True, check=False)
        if ok:
            self.assertEqual(out.returncode, 0, out.stdout + out.stderr)
        return out

    def state(self):
        with open(os.path.join(self.root, ".claude", "task-state.json"), encoding="utf-8") as f:
            return json.load(f)

    def walk_with_loops(self):
        self.run_script("start", "test request", "--size", "large")
        self.run_script("move", "explore", "--reason", "clear")
        self.run_script("move", "understand", "--reason", "missing the button text")
        self.run_script("move", "explore", "--reason", "got it")
        self.run_script("move", "propose", "--reason", "summary ready")
        self.run_script("move", "propose", "--reason", "asked for a smaller title")
        self.run_script("move", "build", "--approved-by", "Someone", "--reason", "ok")
        self.run_script("move", "verify", "--reason", "built")
        self.run_script("verify-result", "--result", "fail", "--evidence", "mobile title cut")
        self.run_script("move", "build", "--reason", "fix mobile title")
        self.run_script("move", "verify", "--reason", "fixed")
        self.run_script("verify-result", "--result", "pass", "--evidence", "all green")

    def test_note_confusion_records_label_and_phase(self):
        self.run_script("start", "test request", "--size", "small")
        self.run_script("note-confusion", "--topic", "  rama\n(copia aparte)  ")
        self.run_script("note-confusion", "--topic", "x" * 200, "--phase", "propose")
        notes = self.state()["confusions"]
        self.assertEqual(notes[0]["topic"], "rama (copia aparte)")
        self.assertEqual(notes[0]["phase"], "understand")
        self.assertEqual(notes[1]["phase"], "propose")
        self.assertLessEqual(len(notes[1]["topic"]), 60)
        self.assertIn("at", notes[0])

    def test_note_confusion_rejects_bad_input(self):
        self.assertNotEqual(self.run_script("note-confusion", "--topic", "PR", ok=False).returncode, 0)
        self.run_script("start", "test request", "--size", "small")
        self.assertNotEqual(self.run_script("note-confusion", "--topic", "  ", ok=False).returncode, 0)
        self.assertNotEqual(self.run_script("note-confusion", "--topic", "PR", "--phase", "nope", ok=False).returncode, 0)

    def test_metrics_json_counts_loops(self):
        self.walk_with_loops()
        self.run_script("note-confusion", "--topic", "contraste")
        m = json.loads(self.run_script("metrics", "--format", "json").stdout)
        self.assertEqual(m["size"], "large")
        self.assertTrue(m["approved"])
        self.assertEqual(m["plan_revisions"], 1)
        self.assertEqual(m["missing_info"], 1)
        self.assertEqual(m["request_changed"], 0)
        self.assertEqual(m["verify_to_build"], 1)
        self.assertEqual(m["deliver_to_build"], 0)
        self.assertEqual(m["plan_changes"], 0)
        self.assertEqual((m["verify_runs"], m["verify_fails"]), (2, 1))
        self.assertEqual(m["confusions"], [{"topic": "contraste", "phase": "verify"}])
        visits = {p["phase"]: p["visits"] for p in m["per_phase"]}
        self.assertEqual(visits["build"], 2)
        self.assertEqual(len(m["timeline"]), 10)
        self.assertNotIn("Someone", json.dumps(m))

    def test_metrics_markdown_block(self):
        self.walk_with_loops()
        self.run_script("note-confusion", "--topic", "<b>PR</b>")
        md = self.run_script("metrics").stdout
        self.assertTrue(md.startswith("<details>\n<summary>guia-web metrics</summary>"))
        self.assertTrue(md.rstrip().endswith("</details>"))
        self.assertIn("Build ↔ verify loops (verify → build): 1", md)
        self.assertIn("&lt;b&gt;PR&lt;/b&gt; (verify)", md)
        self.assertIn("verify → build: fix mobile title", md)
        self.assertNotIn("Someone", md)

    def test_guard_allows_new_commands(self):
        self.run_script("start", "test request", "--size", "small")
        for cmd in ("python3 -I plugins/guia-web/scripts/task_state.py note-confusion --topic PR",
                    "python3 -I plugins/guia-web/scripts/task_state.py metrics --format markdown"):
            hook = json.dumps({"tool_name": "Bash", "tool_input": {"command": cmd}, "cwd": self.root})
            out = subprocess.run([sys.executable, "-I", SCRIPT, "guard"], input=hook, cwd=self.root,
                                 capture_output=True, text=True, check=False)
            self.assertEqual(out.returncode, 0, out.stderr)


if __name__ == "__main__":
    unittest.main()
