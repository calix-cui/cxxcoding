import type { ContentSummary } from './content'

export type Theme = 'light' | 'dark'
export type ProjectLayout = 'tool' | 'agent'

export type ProjectEntry =
  | { entry: string, layout: 'tool', kind: 'component', component: string }
  | { entry: string, layout: ProjectLayout, kind: 'embed', standaloneUrl: string, embedUrl?: string }

export interface ProjectSummary extends ContentSummary {
  layout: ProjectLayout
  entry: string
  stack: string[]
  preview?: { kind: 'timer', image: string } | { kind: 'portrait', light: string, dark: string }
}

export interface Project extends ProjectSummary {
  sourceUrl?: string
  html: string
  target: { kind: 'component' } | { kind: 'embed', standaloneUrl: string, embedUrl: string }
}
