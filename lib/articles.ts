import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { parse } from 'yaml'
import type { Article, ArticleSummary } from '../shared/types/article.ts'
import { renderArticle } from './markdown.ts'

function text(value: unknown, field: string) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} 须为非空字符串`)
  return value.trim()
}

function readArticle(fields: Record<string, unknown>, body: string, imagePath: (path: string) => string): Article {
  const slug = text(fields.slug, 'slug')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('slug 只能使用小写英文和数字，用单个连字符分段')
  const title = text(fields.title, 'title')
  const date = text(fields.date, 'date')
  const day = new Date(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    throw new Error('date 须为有效的 YYYY-MM-DD 日期')
  }
  const { tags = [] } = fields
  if (!Array.isArray(tags)) throw new Error('tags 须为字符串数组')
  const cover = fields.cover === undefined ? undefined : imagePath(text(fields.cover, 'cover'))
  const { html, toc, excerpt } = renderArticle(body, imagePath)
  if (!html.trim()) throw new Error('正文不能为空')
  const summary = text(fields.summary === undefined ? excerpt : fields.summary, 'summary 或首个正文段落')
  return {
    slug, title, date, summary, tags: [...new Set(tags.map(tag => text(tag, '标签')))],
    draft: fields.status === 'draft', cover, html, toc,
  }
}

function collectImage(root: string, file: string, path: string, images: Map<string, Buffer>) {
  if (!/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(path) || /^(?:[\\/]|\w+:)/.test(path)) {
    throw new Error(`请使用本地图片相对路径：${path}`)
  }
  const source = realpathSync(resolve(dirname(file), path))
  if (!source.startsWith(root + sep) || extname(source) !== extname(path)) throw new Error(`图片超出文章目录：${path}`)
  const bytes = readFileSync(source)
  const name = createHash('sha256').update(bytes).digest('hex').slice(0, 20) + extname(source).toLowerCase()
  images.set(name, bytes)
  return '/_articles/media/' + name
}

export function buildArticles(source: string, output: string, preview = false) {
  const hasContent = existsSync(source)
  const root = hasContent ? realpathSync(source) : source
  const posts = new Map<string, Article>()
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
      const post = readArticle(fields, raw.slice(header[0].length), path => collectImage(root, file, path, images))
      const previous = posts.get(post.slug)
      if (previous) {
        if (draft || !previous.draft) throw new Error(`slug 重复：${post.slug}`)
        console.warn(`跳过与公开文章地址重复的草稿：${post.slug}`)
      }
      posts.set(post.slug, post)
    }
    catch (error) {
      const message = `${file}：${error instanceof Error ? error.message : error}`
      if (!draft) throw new Error(message)
      console.warn('跳过未完成的草稿', message)
    }
  }

  // 清掉上一次生成的文章和配图，避免撤回后残留。
  rmSync(output, { recursive: true, force: true })
  mkdirSync(join(output, 'posts'), { recursive: true })
  mkdirSync(join(output, 'media'))
  for (const [name, bytes] of images) writeFileSync(join(output, 'media', name), bytes)
  const catalog: ArticleSummary[] = []
  for (const post of posts.values()) {
    const { html, toc, ...summary } = post
    catalog.push(summary)
    writeFileSync(join(output, 'posts', post.slug + '.json'), JSON.stringify(post))
  }
  catalog.sort((a, b) => a.date === b.date ? a.slug.localeCompare(b.slug) : b.date.localeCompare(a.date))
  writeFileSync(join(output, 'catalog.json'), JSON.stringify(catalog))
  return catalog
}
