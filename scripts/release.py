"""在站点主机上执行。发布与手动回退共用同一次切换和 HTTPS 验收。"""

import fcntl
import json
import os
import re
import signal
import sys
import tarfile
import tempfile
from datetime import datetime, timezone
from http.client import HTTPConnection, HTTPSConnection
from pathlib import Path

HOST = "www.cxxcoding.cn"
VERSION = r"[0-9a-f]{40}-[0-9]+-[0-9]+"


def receive(root, command, stream):
    """部署密钥由 SSH 强制执行此入口，发布目录和执行程序均由主机指定。"""
    activate = re.fullmatch(rf"activate ({VERSION}) (bootstrap|[0-9a-f]{{40}})", command)
    if activate:
        return switch(root, *activate.groups())
    upload = re.fullmatch(rf"upload ({VERSION})", command)
    if not upload:
        raise ValueError("部署密钥仅允许上传和切换版本")

    # 在私有目录解包，禁止链接和设备文件。上传中断时不留下可切换的版本。
    version = upload.group(1)
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        site = Path(tmp) / "site"
        site.mkdir()
        with tarfile.open(fileobj=stream, mode="r|gz") as archive:
            for item in archive:
                if not (item.isdir() or item.isfile()):
                    raise ValueError("只允许普通文件和目录")
                archive.extract(item, site, filter="data")
        if json.loads((site / "release.json").read_bytes())["sha"] != version.split("-")[0]:
            raise ValueError("上传内容与提交不符")
        site.rename(root / "releases" / version)


def check_redirect():
    conn = HTTPConnection(HOST, timeout=8)
    try:
        conn.request("HEAD", "/")
        response = conn.getresponse()
        if response.status not in (301, 308) or response.getheader("Location") != f"https://{HOST}/":
            raise RuntimeError("HTTP 未永久跳转到本站 HTTPS")
    finally:
        conn.close()


def check_file(url, file, status=200):
    conn = HTTPSConnection(HOST, timeout=8)
    try:
        conn.request("GET", url, headers={"Cache-Control": "no-cache"})
        response = conn.getresponse()
        if response.status != status or response.read() != file.read_bytes():
            raise RuntimeError(f"验收失败 {url}，HTTP {response.status}，应返回 {status} 和 {file}")
    finally:
        conn.close()


def smoke(site, paths):
    check_redirect()
    check_file("/release.json", site / "release.json")
    for path in ["/", *paths]:
        check_file(path, site / path.lstrip("/") / "index.html")
    check_file("/missing/old-link/", site / "404.html", 404)


def switch(root, version, expected):
    if not re.fullmatch(rf"bootstrap|{VERSION}", version):
        raise ValueError("无效的发布目录名")
    releases = root / "releases"
    current = root / "current"
    candidate = releases / version
    with (root / "release.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        previous = current.resolve(strict=True)
        if not current.is_symlink() or previous.parent != releases or candidate.is_symlink():
            raise ValueError("current 须指向 releases 下的独立版本目录")
        if json.loads((previous / "release.json").read_bytes())["sha"] != expected:
            raise RuntimeError("线上版本已变更，请重新核对入口")
        manifest = json.loads((candidate / "release.json").read_bytes())
        if manifest["sha"] != version.split("-")[0]:
            raise ValueError("目录与发布清单版本不符")
        if any(not re.fullmatch(r"/(articles|projects)/[a-z0-9-]+/", path) for path in manifest["paths"]):
            raise ValueError("抽查路径须为文章或项目详情页")

        def point_to(site):
            link = root / f".current-{os.getpid()}"
            try:
                link.symlink_to(site.relative_to(root))
                link.replace(current)
            finally:
                if link.is_symlink():
                    link.unlink()

        try:
            point_to(candidate)
            smoke(candidate, manifest["paths"])
            record = f"{datetime.now(timezone.utc).isoformat()} {previous.name} -> {version}"
            with (root / "releases.log").open("a") as log:
                print(record, file=log)
        except BaseException:
            point_to(previous)
            print(f"已回退到 {previous.name}", file=sys.stderr)
            raise
        print(record)


if __name__ == "__main__":
    def interrupt(signum, frame):
        raise SystemExit(1)

    for sig in (signal.SIGHUP, signal.SIGTERM):
        signal.signal(sig, interrupt)
    root = Path(sys.argv[1]).resolve(strict=True)
    if len(sys.argv) == 2:
        os.umask(0o022)
        receive(root, os.environ.get("SSH_ORIGINAL_COMMAND", ""), sys.stdin.buffer)
    else:
        switch(root, sys.argv[2], sys.argv[3])
