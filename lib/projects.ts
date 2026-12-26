import { copyFileSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Project, ProjectEntry, ProjectSummary } from '../shared/types/project.ts'
import { buildCollection, text, textList } from './content.ts'

function https(value: unknown, field: string) {
  const href = text(value, field)
  const url = URL.parse(href)
  if (!url || !/^https:\/\//i.test(href) || url.username || url.password) {
    throw new Error(field + ' 须为完整的 HTTPS 地址，不能含登录信息')
  }
  return url.href
}

const previewDir = '/_projects/previews/'
const interview = previewDir + 'interview.html'

export function buildProjects(root: string, output: string, entries: ProjectEntry[], preview = false) {
  const registry = new Map<string, ProjectEntry>()
  if (!Array.isArray(entries)) throw new Error('project-registry.yaml 须为登记项列表')
  for (const item of entries) {
    if (typeof item?.entry !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.entry)) {
      throw new Error('project-registry.yaml 的 entry 无效：' + item?.entry)
    }
    if (registry.has(item.entry)) throw new Error('entry 重复登记：' + item.entry)
    registry.set(item.entry, item)
  }

  const catalog = buildCollection<ProjectSummary>('projects', join(root, 'content/projects'), output, preview, (fields, meta) => {
    const entry = text(fields.entry, 'entry')
    const layout = text(fields.layout, 'layout')
    if (['component', 'kind', 'standaloneUrl', 'embedUrl'].some(key => key in fields)) {
      throw new Error(entry + ' 的运行方式与地址只能在 project-registry.yaml 登记')
    }
    const item = registry.get(entry)
    let target: Project['target']
    let poster: ProjectSummary['preview']
    // 本地测试页不允许作为正式应用发布。
    if (preview && meta.draft && entry === 'interview-demo' && !item && layout === 'agent') {
      target = { kind: 'embed', standaloneUrl: interview, embedUrl: interview }
      poster = { kind: 'portrait', light: previewDir + 'interviewer-light.png', dark: previewDir + 'interviewer-dark.png' }
    }
    else {
      if (!item) throw new Error('未登记 entry：' + entry)
      if (layout !== item.layout) throw new Error(entry + ' 与 layout 不匹配：' + layout)
      if (item.kind === 'component') {
        const file = item.component
        if (layout !== 'tool' || typeof file !== 'string' || !/^(?:[\w-]+\/)*[\w-]+\.vue$/.test(file)
          || !statSync(join(root, 'app/tools', file), { throwIfNoEntry: false })?.isFile()) {
          throw new Error(entry + ' 的工具组件无效：' + file)
        }
        target = { kind: 'component' }
        if (file === 'PixelTimer.vue') poster = { kind: 'timer', image: previewDir + 'tomato.svg' }
      }
      else if (item.kind === 'embed') {
        const standaloneUrl = https(item.standaloneUrl, entry + '.standaloneUrl')
        const embedUrl = item.embedUrl === undefined ? standaloneUrl : https(item.embedUrl, entry + '.embedUrl')
        target = { kind: 'embed', standaloneUrl, embedUrl }
      }
      else throw new Error(entry + ' 的 kind 无效')
    }
    if (layout !== 'agent' && layout !== 'tool') throw new Error('无效的 layout：' + layout)
    return {
      summary: { ...meta, entry, layout, preview: poster, stack: textList(fields.stack, 'stack'), summary: text(fields.summary, 'summary') },
      extra: { target, sourceUrl: fields.sourceUrl === undefined ? undefined : https(fields.sourceUrl, 'sourceUrl') },
    }
  })

  // 按最终清单生成静态导入路径，撤回项目时一并移除组件和专属素材。
  const imports = new Set<string>()
  const dir = join(output, 'previews')
  mkdirSync(dir)
  for (const project of catalog) {
    const item = registry.get(project.entry)
    if (item?.kind === 'component') imports.add(`  '${item.entry}': () => import('~/tools/${item.component}'),`)
    if (project.preview?.kind === 'timer') {
      copyFileSync(join(root, 'app/assets/tomato.svg'), join(dir, 'tomato.svg'))
    }
    if (project.preview?.kind === 'portrait') {
      copyFileSync(join(root, 'fixtures/interview/index.html'), join(dir, 'interview.html'))
      copyFileSync(join(root, 'docs/UI设计/素材/面试官-昼.png'), join(dir, 'interviewer-light.png'))
      copyFileSync(join(root, 'docs/UI设计/素材/面试官-夜.png'), join(dir, 'interviewer-dark.png'))
    }
  }
  writeFileSync(join(output, 'loaders.ts'), `import type { Component } from 'vue'
export const loaders: Record<string, () => Promise<{ default: Component }>> = {
${[...imports].join('\n')}
}\n`)
  return catalog
}
