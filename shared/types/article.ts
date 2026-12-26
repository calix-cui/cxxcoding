import type { ContentSummary } from './content'

export interface ArticleSummary extends ContentSummary {
  tags: string[]
}

export interface Article extends ArticleSummary {
  html: string
  toc: { id: string, title: string, level: number }[]
}
