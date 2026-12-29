# CXXCODING

个人技术博客与独立项目展示站。使用 Vue 3、Nuxt 4 和 TypeScript，预渲染为静态文件。

[开发计划](tasks/plan.md) · [任务清单与验收](tasks/todo.md) · [界面设计](docs/UI设计/README.md) · [技术架构](docs/技术架构.md)

## 本地开发

推荐使用 Node.js 24.15 以上的 24.x 版本。首次运行 `npm ci`，再用 `npm run dev` 打开终端显示的本地地址。

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | 检查 Nuxt 和 Vue 类型 |
| `npm run build` | 生成可发布的 `.output/public/` |
| `npm run preview` | 在本机 4173 端口预览上次构建的静态站 |
| `npm test` | 校验文章和项目，重新构建，检查桌面与手机的导航、主题、404、计时和嵌入恢复 |

测试使用 macOS 上的 Chrome。其他系统首次运行前执行 `npx playwright install chromium`。测试使用 4173 端口检查正式构建，4174 端口运行隔离的项目样例。

## 写文章

1. 在 [content/articles/](content/articles/) 新建 Markdown 文件，可参考 [ai-agent.md](content/articles/ai-agent.md)。先填 `status: draft`、`slug`、`title` 和 `date`，用 `npm run dev` 预览。图片路径相对于当前文件，摘要默认取首个正文段落。
2. 准备公开时改成 `status: published`，执行 `npm run build` 和 `npm run preview` 检查正式版本。修改标题保留原 `slug` 与首次发布日期，撤回时把状态改回 `draft` 并重新构建。

详见[文章字段约定](docs/接口设计.md#1-作者提交给构建系统的内容)。三篇样例均为草稿，正式版本暂时没有文章。仓库公开，草稿也能从 Git 历史读取，请勿提交私密内容。

## 接入项目

1. 在 [project-registry.yaml](project-registry.yaml) 登记入口。本地工具组件放在 [app/tools/](app/tools/)，独立应用登记完整页面和嵌入页面的 HTTPS 地址。两种入口的[接入约定](docs/接口设计.md#2-项目交给博客的运行入口)包含消息格式和就绪超时。
2. 在 [content/projects/](content/projects/) 添加 Markdown，填写与登记项一致的 `entry`、`layout`，并撰写使用说明。参考[番茄钟](content/projects/pomodoro.md)。预览和发布步骤与文章相同。

`npm run dev` 启动后，可在 `/projects/pomodoro/` 和 `/projects/interview/` 预览两个草稿。面试助手仅用本地预设题演示嵌入，未连接模型。正式接入时替换 `interview-demo`，指向已登记的独立应用。

## 发布与维护

[GitHub Actions](.github/workflows/site.yml) 对推送和拉取请求执行检查与构建。推送到 `main` 时，**只改[维护文档](deploy/README.md#日常发布)会跳过部署**。文章、项目和网站代码更新仍自动发布到 [www.cxxcoding.cn](https://www.cxxcoding.cn/)。新增 Vue 工具时，在[入口检查](scripts/check-entries.mjs)中补充对应操作。

- [服务器部署与回退](deploy/README.md) · [当前线上版本](https://www.cxxcoding.cn/release.json) · [发布记录](https://github.com/calix-cui/cxxcoding/actions/workflows/site.yml)
- [宝塔面板证书与自动同步](deploy/证书维护.md) · [上线与验收记录](tasks/todo.md#自动部署)

[原始开发参考 · AI Coding Prompts](Prompts/README.md)
