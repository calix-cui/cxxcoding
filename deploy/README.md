# 站点发布

## 首次接入

1. 为 `www.cxxcoding.cn` 配好有效证书和续期。HTTP 保留证书验证路径，其余请求用 301 或 308 跳转到 `https://www.cxxcoding.cn$request_uri`。
2. 主机需有 Nginx、SSH 和支持 `tarfile.data_filter` 的 Python 3。按下节限制部署密钥，只授予独立部署用户对发布目录的写权限。下文以 `/srv/cxxcoding` 为例，Nginx 只需读取静态文件。
3. 在发布目录建 `releases/bootstrap/`，放入现站公开静态文件，确认有 `index.html` 和 `404.html`。新建 `release.json`，内容为 `{"sha":"bootstrap","paths":[],"entries":{}}`。在发布目录执行 `ln -s releases/bootstrap current`。保留原站点目录和配置备份。
4. 在 HTTPS 站点中合入 [Nginx 配置](nginx.conf)，按实际目录修改 `root`，移除冲突的重写规则。执行 `nginx -t` 通过后重载。在主机和外网分别核对 HTTP 跳转、HTTPS 首页和 `/release.json`，确认 `/missing/old-link/` 和 `/releases/bootstrap/` 返回 404。
5. 在 GitHub 创建 `production` 环境，限制为 `main` 分支。按下表配置后，确认可以公开的内容，把仓库变量 `DEPLOY_ENABLED` 设为 `true`。下一次推送到 `main` 触发首次发布。

| production 配置 | 值 |
| --- | --- |
| 环境变量 | `DEPLOY_HOST`、`DEPLOY_PORT`（默认 22）、`DEPLOY_USER` |
| 环境密钥 | `DEPLOY_KEY` 存部署专用私钥，`DEPLOY_KNOWN_HOSTS` 存通过主机控制台核对过指纹的 known_hosts 条目，主机名和端口须匹配 |

## 部署密钥权限

管理员将 [release.py](../scripts/release.py) 安装到主机的 `/usr/local/lib/cxxcoding/release.py`。程序、部署账号的主目录和 `.ssh/authorized_keys` 由管理员持有，部署账号不可修改。专用公钥按下列格式写入，替换末尾的公钥占位符。

```text
restrict,command="/usr/bin/python3 -I /usr/local/lib/cxxcoding/release.py /srv/cxxcoding" ssh-ed25519 公钥内容
```

密钥仅允许 `upload 版本` 和 `activate 版本 上一提交`。发布目录由主机固定。修改接收程序后，管理员需先核对差异并更新主机副本，常规发文无需更新。

## 检查与回退

每次发布都使用通过测试的压缩包。工作流读取当前 `/release.json`，只探测新增、重新公开或变更的项目。切换后核对 HTTP 跳转、HTTPS 版本、首页、各一条可用的文章和项目详情，以及真实 404。没有公开内容的栏目跳过详情检查。

- 切换失败先看 Actions 日志。验收异常自动切回原目录。对照 `current` 指向、`/release.json` 的 `sha` 和发布目录的 `releases.log`，只选成功记录中的版本回退。
- 手动回退前关闭 `DEPLOY_ENABLED`，等在途发布结束，核对目标版本不会重新公开已撤内容。由管理员在主机上以部署用户身份运行下方命令，替换用户、目录、目标版本目录名和当前清单的 `sha`。修正 `main` 后再恢复发布。

```sh
runuser -u deploy -- /usr/bin/python3 -I /usr/local/lib/cxxcoding/release.py /srv/cxxcoding 目标版本目录名 当前版本SHA
```

历史版本、失败和过期任务的目录均留在 `releases/`。定期核对磁盘，清理时保留当前版本及需要回退的成功版本。
