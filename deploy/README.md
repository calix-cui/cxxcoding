# 服务器部署与回退

[生产站](https://www.cxxcoding.cn/) · [Actions 发布记录](https://github.com/calix-cui/cxxcoding/actions/workflows/site.yml) · [上线验收](../tasks/todo.md#自动部署) · [宝塔证书与自动同步](证书维护.md)

## 日常发布

推送到 `main` 后，[工作流](../.github/workflows/site.yml)照常检查、测试并构建静态站。[发布判断](../scripts/should-deploy.sh)比较整次推送前后的文件。

- **只改维护文档**时，跳过打包、上传和部署。范围包括仓库根目录的 Markdown，`docs/` 下的 Markdown 和 PDF，以及 `deploy/`、`tasks/`、`Principles/`、`Prompts/`、`Rules/`、`DesignAssets/` 下的 Markdown。
- **其他改动**照常发布，包括 `content/articles/`、`content/projects/` 的新增、修改和撤回，项目登记表、工具代码、`docs/UI设计/素材/` 下的插画和 `DesignAssets/ui.css`。文档和站点一起改也会发布。

部署串行执行，核对构建包摘要，只探测新增、重新公开或变更的项目入口。打包前和上传后均复查 `main`。如果后续推送只改了文档，正在发布的文章或项目仍会上线。若站点内容已变化，旧任务跳过切换。

[主机接收程序](../scripts/release.py)核对当前版本与发布前读取的清单，在锁内原子替换 `current` 软链接。随后检查 HTTP 跳转、HTTPS 清单、首页、每个非空栏目的一条详情和自定义 404。检查失败自动切回原目录，成功才写入 `releases.log`。

### 如何确认上线

在服务器上运行以下只读命令。把清单的 `sha` 与最近一次实际切换成功的提交对照，再核对当前目录和成功记录。只改文档后，线上版本可以落后于 `main`。目录名为 `完整提交SHA-运行ID-尝试次数`，重跑同一提交也能区分。发布日志使用 UTC 时间。

```sh
curl -fsS --max-time 15 -w '\n' https://www.cxxcoding.cn/release.json
readlink -f /srv/cxxcoding/current
tail -n 5 /srv/cxxcoding/releases.log
```

若检查成功但页面没更新，先看 `deploy` 是否跳过，再查仓库变量 `DEPLOY_ENABLED`、最新提交和版本清单。若只有图片或脚本 404，检查宝塔生成的静态资源规则是否仍指向旧目录。

## 生产配置

| 位置 | 维护要点 |
| --- | --- |
| 主机 | OpenCloudOS 9.6，宝塔管理 Nginx。接收程序依赖 SSH 和支持 `tarfile.data_filter` 的 Python 3。Node.js 构建在 GitHub 完成 |
| 发布目录 | 部署用户可写 `/srv/cxxcoding/` 及其子目录。`releases/` 下每版独立，`current` 指向生效版本。Nginx 只需读取静态文件 |
| 仓库变量 | `DEPLOY_ENABLED=true` 开启自动发布。关闭后，推送仍会执行检查 |
| GitHub 环境 | `production` 仅允许 `main` 分支。变量为 `DEPLOY_HOST`、`DEPLOY_PORT`、`DEPLOY_USER`，以环境实际值为准 |
| 环境密钥 | `DEPLOY_KEY` 为部署专用私钥，`DEPLOY_KNOWN_HOSTS` 为已核验的主机公钥条目。更换主机或端口后重新核对指纹和条目 |

### 宝塔与 Nginx

实际配置文件为 `/www/server/panel/vhost/nginx/html_www.cxxcoding.cn.conf`。宝塔站点根目录仍为 `/www/wwwroot/www.cxxcoding.cn`，用于证书文件验证。页面、图片和脚本由 `location /` 下的 `root /srv/cxxcoding/current` 提供，内部 `/404.html` 也指向这里。

[通用 Nginx 示例](nginx.conf)适合独立站点。宝塔已有 `server` 级别的 `root` 和证书规则，直接覆盖会影响续签。修改前备份虚拟主机配置，保留 `/.well-known/acme-challenge/` 的 HTTP 访问，避免旧的图片、JS、CSS 正则优先匹配。保留 `try_files $uri $uri/ =404`、自定义 404、`/200.html` 返回 404 和缓存重新验证规则。

修改后执行 `nginx -t && nginx -s reload`。复查 HTTP 跳转至同路径 HTTPS、首页和清单返回 200、失效地址与 `/releases/bootstrap/` 返回 404。使用临时验证文件检查证书路径，核对正文后移除测试文件。

### 迁移或重新接入

1. 先关闭部署开关，等在途发布结束。备份站点配置和公开页面。首发前的配置在 `/var/backups/cxxcoding/before-live-*/original.conf`。确认[域名证书与续签](证书维护.md)可用。
2. 在新主机安装接收程序并配置受限密钥。迁移已有发布目录时保留当前版本、成功记录和回退版本。全新接入才创建 `releases/bootstrap/`，放入原站的 `index.html`、`404.html` 和内容为 `{"sha":"bootstrap","paths":[],"entries":{}}` 的 `release.json`，再在发布目录执行 `ln -s releases/bootstrap current`。
3. 按上节接入 Nginx，分别从主机和外网复查。清单必须在首次自动发布前可读。更新 GitHub 环境后再开启开关，由下一次站点变更触发发布。

管理员将 [release.py](../scripts/release.py) 安装到 `/usr/local/lib/cxxcoding/release.py`。程序、部署账号主目录和 `.ssh/authorized_keys` 由管理员持有。专用公钥使用以下形式，仅允许 [部署脚本](../scripts/deploy.sh)请求上传和切换版本。

```text
restrict,command="/usr/bin/python3 -I /usr/local/lib/cxxcoding/release.py /srv/cxxcoding" ssh-ed25519 公钥内容
```

修改接收程序后，管理员需单独更新主机副本。在本地仓库执行 `shasum -a 256 scripts/release.py`，与主机的 `sha256sum /usr/local/lib/cxxcoding/release.py` 结果比对。

## 手动回退

1. 将 `DEPLOY_ENABLED` 设为 `false`，等待在途发布结束。按成功记录选择目标目录，确认不会重新公开已撤内容。`bootstrap` 是首发前的宝塔默认页。
2. 在服务器上以管理员身份设置下列变量。`DEPLOY_USER` 取自生产环境，`TARGET` 填完整目标目录名，`CURRENT_SHA` 填切换前线上清单的 `sha`。若基线变化，重新核对，勿强制覆盖。

```sh
runuser -u "${DEPLOY_USER:?}" -- /usr/bin/python3 -I /usr/local/lib/cxxcoding/release.py \
  /srv/cxxcoding "${TARGET:?}" "${CURRENT_SHA:?}"
```

3. 再次[确认线上版本](#如何确认上线)，修正 `main` 后恢复开关并推送。清理历史目录时保留当前版和所需回退版。上传完成后被跳过或验收失败的目录可能仍在，目录存在不代表发布成功。

站点回退只切换静态文件。Nginx 配置、证书和独立应用需要分别恢复。
