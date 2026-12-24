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
| `npm test` | 检查文章校验、草稿隔离和正文渲染，重新构建并检查桌面与手机的主题、导航和 404 |

测试使用 macOS 上的 Chrome。其他系统首次运行前执行 `npx playwright install chromium`。测试时请保持 4173 端口空闲。

## 写文章

1. 在 [content/articles/](content/articles/) 新建 Markdown 文件，可参考 [ai-agent.md](content/articles/ai-agent.md)。先填 `status: draft`、`slug`、`title` 和 `date`，用 `npm run dev` 预览。图片路径相对于当前文件，摘要默认取首个正文段落。
2. 准备公开时改成 `status: published`，执行 `npm run build` 和 `npm run preview` 检查正式版本。修改标题保留原 `slug` 与首次发布日期，撤回时把状态改回 `draft` 并重新构建。

详见[文章字段约定](docs/接口设计.md#1-作者提交给构建系统的内容)。三篇样例均为草稿，正式版本暂时没有文章。自动部署安排在第四阶段。

[原始开发参考 · AI Coding Prompts](Prompts/README.md)
