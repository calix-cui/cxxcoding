export interface ArticleSummary {
  slug: string
  title: string
  date: string
  summary: string
  tags: string[]
  cover?: string
  draft: boolean
}

export interface Article extends ArticleSummary {
  html: string
  toc: { id: string, title: string, level: number }[]
}
