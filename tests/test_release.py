import io
import json
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import release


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
