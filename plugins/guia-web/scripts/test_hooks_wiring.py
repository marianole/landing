"""Tests for how guia-web's hooks are wired.

The hooks live in the project's .claude/settings.json (not in the plugin's hooks.json),
so they always run from the open checkout, with no install step.

Run from the repo root: python3 -I -m unittest discover -s plugins/guia-web/scripts -p "test_*.py"
"""
import json
import os
import subprocess
import tempfile
import unittest

SCRIPTS = os.path.dirname(os.path.abspath(__file__))
PLUGIN = os.path.dirname(SCRIPTS)
ROOT = os.path.dirname(os.path.dirname(PLUGIN))
PREFIX = '"$CLAUDE_PROJECT_DIR"/plugins/guia-web/scripts/'


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def commands(hooks):
    for groups in hooks.values():
        for group in groups:
            for hook in group["hooks"]:
                yield hook["command"]


class HooksWiringTest(unittest.TestCase):
    def test_plugin_hooks_are_empty(self):
        self.assertEqual(load(os.path.join(PLUGIN, "hooks", "hooks.json")), {"hooks": {}})

    def test_settings_hooks_point_at_existing_scripts(self):
        hooks = load(os.path.join(ROOT, ".claude", "settings.json"))["hooks"]
        self.assertEqual(sorted(hooks), ["PreToolUse", "SessionStart", "UserPromptSubmit"])
        cmds = list(commands(hooks))
        self.assertEqual(len(cmds), 4)
        for cmd in cmds:
            self.assertNotIn("CLAUDE_PLUGIN_ROOT", cmd)
            self.assertIn(PREFIX, cmd)
            script = cmd.split(PREFIX, 1)[1].split()[0]
            self.assertTrue(os.path.isfile(os.path.join(SCRIPTS, script)), script)

    def run_inicio(self, config_dir):
        env = dict(os.environ, CLAUDE_CONFIG_DIR=config_dir, CLAUDE_PROJECT_DIR=ROOT)
        out = subprocess.run(["bash", os.path.join(SCRIPTS, "inicio.sh")], cwd=ROOT, env=env,
                             capture_output=True, text=True, check=False)
        self.assertEqual(out.returncode, 0, out.stderr)
        return out.stdout

    def test_inicio_warns_when_marketplace_missing(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertIn("no está registrado", self.run_inicio(tmp))

    def test_inicio_quiet_when_marketplace_points_here(self):
        with tempfile.TemporaryDirectory() as tmp:
            os.makedirs(os.path.join(tmp, "plugins"))
            with open(os.path.join(tmp, "plugins", "known_marketplaces.json"), "w", encoding="utf-8") as f:
                json.dump({"xxxx-local": {"installLocation": ROOT}}, f)
            self.assertNotIn("[guia-web] Aviso", self.run_inicio(tmp))

    def test_cada_pedido_has_fallback(self):
        out = subprocess.run(["bash", os.path.join(SCRIPTS, "cada-pedido.sh")], cwd=ROOT,
                             capture_output=True, text=True, check=False)
        self.assertIn("plugins/guia-web/skills/tarea/SKILL.md", out.stdout)


if __name__ == "__main__":
    unittest.main()
