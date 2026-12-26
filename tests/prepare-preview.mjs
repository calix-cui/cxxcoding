import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// 隔离测试服务，避免占用作者正在预览的 Nuxt 实例或依赖现有草稿。
const root = '.data/test-site'
rmSync(root, { force: true, recursive: true })
for (const path of ['app', 'fixtures', 'lib', 'modules', 'shared', 'public', 'DesignAssets/ui.css',
  'docs/UI设计/素材', 'nuxt.config.ts', 'package.json', 'project-registry.yaml', 'tsconfig.json']) {
  cpSync(path, join(root, path), { recursive: true })
}

mkdirSync(join(root, 'content/projects'), { recursive: true })
for (const [slug, title, layout, entry] of [
  ['pomodoro', '像素番茄钟', 'tool', 'pixel-timer'],
  ['interview', '面试助手', 'agent', 'interview-demo'],
]) {
  writeFileSync(join(root, 'content/projects', slug + '.md'),
    `---\nstatus: draft\nslug: ${slug}\ntitle: ${title}\ndate: 2026-06-18\nlayout: ${layout}\nentry: ${entry}\nsummary: 接入测试\n---\n使用说明正文。\n`)
}
