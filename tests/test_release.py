import io
import json
import os
import subprocess
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import release


class DeployDecisionTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.git("init", "-q", "-b", "main")
        self.git("remote", "add", "origin", ".")
        self.base = self.commit("README.md")

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, text=True).strip()

    def commit(self, *paths):
        for name in paths:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("测试内容")
        self.git("add", "-A")
        self.git("-c", "user.name=test", "-c", "user.email=test@example.org",
                 "commit", "--no-gpg-sign", "-qm", "模拟推送")
        return self.git("rev-parse", "HEAD")

    def decision(self, sha, *before):
        script = Path(__file__).resolve().parents[1] / "scripts/should-deploy.sh"
        return subprocess.check_output(
            ["bash", script, *before], cwd=self.root, text=True,
            env={**os.environ, "GITHUB_SHA": sha},
        ).strip()

    def test_docs_do_not_cancel_article(self):
        article = self.commit("content/articles/README.md")
        docs = self.commit("AGENTS.md", "docs/UI设计/README.md", "docs/UI设计/桌面端.pdf",
                           "deploy/证书维护.md", "tasks/todo.md")
        self.assertEqual(self.decision(docs, article), "false")
        self.assertEqual(self.decision(docs, self.base), "true")
        self.assertEqual(self.decision(article, self.base), "true")
        self.assertEqual(self.decision(article), "true")
        project = self.commit("content/projects/demo.md", "Principles/说明.md")
        self.assertEqual(self.decision(project, docs), "true")
        self.assertEqual(self.decision(article), "false")

    def test_site_assets_and_withdrawal(self):
        image = self.commit("docs/UI设计/素材/书斋昼夜.png")
        self.assertEqual(self.decision(image, self.base), "true")
        project = self.commit("content/projects/demo.md")
        self.assertEqual(self.decision(project, image), "true")
        (self.root / "content/projects/demo.md").unlink()
        withdrawn = self.commit("docs/demo.md")
        self.assertEqual(self.decision(withdrawn, project), "true")


class ReleaseTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name).resolve()
        self.current = self.root / "current"
        self.version = "a" * 40 + "-1-1"
        for name in ("bootstrap", self.version):
            site = self.root / "releases" / name
            site.mkdir(parents=True)
            manifest = {"sha": name.split("-")[0], "paths": ["/articles/demo/"]}
            (site / "release.json").write_text(json.dumps(manifest))
        self.current.symlink_to("releases/bootstrap")
        self.enterContext(patch.object(release, "check_redirect"))
        self.check = self.enterContext(patch.object(release, "check_file"))

    def test_deploy_key_commands(self):
        with self.assertRaisesRegex(ValueError, "部署密钥"):
            release.receive(self.root, "pwd", io.BytesIO())

        package = io.BytesIO()
        source = self.root / "releases" / self.version
        with tarfile.open(fileobj=package, mode="w:gz") as archive:
            archive.add(source, arcname=".")
        version = "a" * 40 + "-2-1"
        package.seek(0)
        release.receive(self.root, "upload " + version, package)
        self.assertEqual(self.current.resolve().name, "bootstrap")
        release.receive(self.root, f"activate {version} bootstrap", io.BytesIO())
        self.assertEqual(self.current.resolve().name, version)

    def test_switch_and_check_pages(self):
        release.switch(self.root, self.version, "bootstrap")
        self.assertEqual(self.current.resolve().name, self.version)
        self.assertEqual([call.args[0] for call in self.check.call_args_list],
                         ["/release.json", "/", "/articles/demo/", "/missing/old-link/"])
        self.assertEqual(self.check.call_args.args[2], 404)

    def test_baseline_changed(self):
        with self.assertRaisesRegex(RuntimeError, "线上版本已变更"):
            release.switch(self.root, self.version, "b" * 40)
        self.assertEqual(self.current.resolve().name, "bootstrap")
        self.check.assert_not_called()

    def test_rollback_after_switch(self):
        def unavailable(url, file, status=200):
            if url == "/articles/demo/":
                self.assertEqual(self.current.resolve().name, self.version)
                raise TimeoutError

        self.check.side_effect = unavailable
        with self.assertRaises(TimeoutError):
            release.switch(self.root, self.version, "bootstrap")
        self.assertEqual(self.current.resolve().name, "bootstrap")
        self.assertFalse((self.root / "releases.log").exists())
