import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { parse } from 'yaml'
import type { ContentSummary } from '../shared/types/content.ts'
import { renderArticle } from './markdown.ts'

export function text(value: unknown, field: string) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} 须为非空字符串`)
  return value.trim()
}

export function textList(value: unknown = [], field: string) {
  if (!Array.isArray(value)) throw new Error(field + ' 须为字符串数组')
  return [...new Set(value.map(item => text(item, field)))]
}

function metadata(fields: Record<string, unknown>, imagePath: (path: string) => string) {
  const slug = text(fields.slug, 'slug')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('slug 只能使用小写英文和数字，用单个连字符分段')
  const title = text(fields.title, 'title')
  const date = text(fields.date, 'date')
  const day = new Date(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    throw new Error('date 须为有效的 YYYY-MM-DD 日期')
  }
  const cover = fields.cover === undefined ? undefined : imagePath(text(fields.cover, 'cover'))
  return { slug, title, date, cover, draft: fields.status === 'draft' }
}

function collectImage(collection: string, root: string, file: string, path: string, images: Map<string, Buffer>) {
  if (!/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(path) || /^(?:[\\/]|\w+:)/.test(path)) {
    throw new Error(`请使用本地图片相对路径：${path}`)
  }
  const source = realpathSync(resolve(dirname(file), path))
  if (!source.startsWith(root + sep) || extname(source) !== extname(path)) throw new Error(`图片超出内容目录：${path}`)
  const bytes = readFileSync(source)
  const name = createHash('sha256').update(bytes).digest('hex').slice(0, 20) + extname(source).toLowerCase()
  images.set(name, bytes)
  return '/_' + collection + '/media/' + name
}

export function buildCollection<T extends ContentSummary>(
  collection: 'articles' | 'projects', source: string, output: string, preview: boolean,
  describe: (fields: Record<string, unknown>, meta: ReturnType<typeof metadata>, excerpt: string) =>
    { summary: T, extra?: object },
) {
  const hasContent = existsSync(source)
  const root = hasContent ? realpathSync(source) : source
  const posts = new Map<string, { summary: T, detail: object }>()
  const images = new Map<string, Buffer>()
  const files = hasContent ? readdirSync(root, { recursive: true, encoding: 'utf8' }) : []
  for (const path of files) {
    if (!path.endsWith('.md')) continue
    const file = join(root, path)
    let draft = false
    try {
      const raw = readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
      const header = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(raw)
      if (!header) throw new Error('缺少带 status 的 YAML 文件头')
      const fields = parse(header[1]!)
      if (typeof fields?.status === 'string') fields.status = fields.status.trim()
      if (fields?.status !== 'draft' && fields?.status !== 'published') {
        throw new Error('文件头必须填写 status，取值为 draft 或 published')
      }
      draft = fields.status === 'draft'
      // 先判断发布状态，草稿的正文和图片都不参与正式构建。
      if (draft && !preview) continue
      const imagePath = (path: string) => collectImage(collection, root, file, path, images)
      const meta = metadata(fields, imagePath)
      const { html, toc, excerpt } = renderArticle(raw.slice(header[0].length), imagePath)
      if (!html.trim()) throw new Error('正文不能为空')
      const { summary: post, extra } = describe(fields, meta, excerpt)
      const previous = posts.get(post.slug)
      if (previous) {
        if (draft || !previous.summary.draft) throw new Error(`slug 重复：${post.slug}`)
        console.warn(`跳过与公开内容地址重复的草稿：${post.slug}`)
      }
      posts.set(post.slug, { summary: post, detail: { ...post, html, toc, ...extra } })
    }
    catch (error) {
      const message = `${file}：${error instanceof Error ? error.message : error}`
      if (!draft) throw new Error(message)
      console.warn('跳过未完成的草稿', message)
    }
  }

  // 清掉上一次生成的内容和配图，避免撤回后残留。
  rmSync(output, { recursive: true, force: true })
  mkdirSync(join(output, 'posts'), { recursive: true })
  mkdirSync(join(output, 'media'))
  for (const [name, bytes] of images) writeFileSync(join(output, 'media', name), bytes)
  const catalog: T[] = []
  for (const { summary, detail } of posts.values()) {
    catalog.push(summary)
    writeFileSync(join(output, 'posts', summary.slug + '.json'), JSON.stringify(detail))
  }
  catalog.sort((a, b) => a.date === b.date ? a.slug.localeCompare(b.slug) : b.date.localeCompare(a.date))
  writeFileSync(join(output, 'catalog.json'), JSON.stringify(catalog))
  return catalog
}
