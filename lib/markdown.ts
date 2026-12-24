import MarkdownIt, { type Token } from 'markdown-it'
import hljs from 'highlight.js'
import type { Article } from '../shared/types/article.ts'

const md = new MarkdownIt({ html: false })
const { escapeHtml } = md.utils
const rules = md.renderer.rules

rules.table_open = () => '<div class="table-scroll" tabindex="0"><table>'
rules.table_close = () => '</table></div>\n'

rules.code_block = rules.fence = (tokens, index) => {
  const { content, info } = tokens[index]!
  const name = info.trim().split(/\s+/)[0] || 'text'
  const language = hljs.getLanguage(name)
  const code = language ? hljs.highlight(content, { language: name }).value : escapeHtml(content)
  return `<div class="snippet"><div class="code-bar">${escapeHtml(language?.name || name)}
    <button type="button" data-copy="code" aria-live="polite">复制</button></div>
    <pre tabindex="0"><code>${code}</code></pre></div>\n`
}

rules.heading_close = (tokens, index) => {
  const heading = tokens[index]!
  const button = heading.meta ? '<button type="button" data-copy="link" aria-label="复制小节链接"></button>' : ''
  return `${button}</${heading.tag}>\n`
}

function plainText(tokens: Token[]) {
  return tokens.map(({ type, content }) => {
    if (type === 'text' || type === 'code_inline') return content
    return type === 'softbreak' || type === 'hardbreak' ? ' ' : ''
  }).join('').trim()
}

export function renderArticle(body: string, imagePath: (path: string) => string) {
  const tokens = md.parse(body, {})
  const toc: Article['toc'] = []
  const ids = new Set<string>()
  let excerpt = ''
  for (const [index, token] of tokens.entries()) {
    if (token.type !== 'inline' || !token.children) continue
    for (const child of token.children) {
      if (child.type !== 'image') continue
      const src = String(child.attrGet('src') || '')
      if (!/^https?:\/\//i.test(src)) child.attrSet('src', imagePath(decodeURIComponent(src)))
    }

    const open = tokens[index - 1]
    if (open?.type === 'paragraph_open' && !open.level && !excerpt) excerpt = plainText(token.children)
    if (open?.type !== 'heading_open') continue
    const title = plainText(token.children)
    if (!title) continue
    const base = 's-' + (title.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join('-') || 'section')
    let id = base
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`
    ids.add(id)
    open.attrSet('id', id)
    tokens[index + 1]!.meta = { id }
    toc.push({ id, title, level: Number(open.tag[1]) })
  }
  return { html: md.renderer.render(tokens, md.options, {}), toc, excerpt }
}
