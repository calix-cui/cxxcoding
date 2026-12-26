import type { ProjectSummary } from '~~/shared/types/project'
import catalog from '#projects/catalog.json'

// 构建时已校验布局与预览类型，JSON 导入会把这两个字面量推断为 string。
export const projects = catalog as ProjectSummary[]
