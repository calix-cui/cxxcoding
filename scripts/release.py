"""在站点主机上执行。发布与手动回退共用同一次切换和 HTTPS 验收。"""

import fcntl
import json
import os
import re
import signal
import sys
from datetime import datetime, timezone
from http.client import HTTPConnection, HTTPSConnection
from pathlib import Path

HOST = "www.cxxcoding.cn"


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
    if not re.fullmatch(r"bootstrap|[0-9a-f]{40}-[0-9]+-[0-9]+", version):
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
    switch(Path(sys.argv[1]).resolve(strict=True), sys.argv[2], sys.argv[3])
