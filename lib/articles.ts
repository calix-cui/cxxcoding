import { buildCollection, text, textList } from './content.ts'
import type { ArticleSummary } from '../shared/types/article.ts'

export function buildArticles(source: string, output: string, preview = false) {
  return buildCollection<ArticleSummary>('articles', source, output, preview, (fields, meta, excerpt) => ({
    summary: {
      ...meta,
      summary: text(fields.summary === undefined ? excerpt : fields.summary, 'summary 或首个正文段落'),
      tags: textList(fields.tags, 'tags'),
    },
  }))
}
