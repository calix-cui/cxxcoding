/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { parse } from 'yaml'
import { buildArticles } from '../lib/articles.ts'
import { buildProjects } from '../lib/projects.ts'

export default defineNuxtModule({
  setup(_, nuxt) {
    const { dev, rootDir } = nuxt.options
    const registry = join(rootDir, 'project-registry.yaml')
    for (const name of ['articles', 'projects']) {
      const source = join(rootDir, 'content', name)
      const dir = join(rootDir, '.data', name + (dev ? '-dev' : '-build'))
      nuxt.options.alias['#' + name] = dir
      const posts = name === 'articles'
        ? buildArticles(source, dir, dev)
        : buildProjects(rootDir, dir, parse(readFileSync(registry, 'utf8')) ?? [], dev)
      nuxt.hook('nitro:config', (config) => {
        config.publicAssets ||= []
        const folders = name === 'articles' ? ['media'] : ['media', 'previews']
        for (const folder of folders) {
          config.publicAssets.push({ dir: join(dir, folder), baseURL: '/_' + name + '/' + folder, maxAge: 0 })
        }
      })
      nuxt.hook('prerender:routes', ({ routes }) => {
        for (const post of posts) routes.add('/' + name + '/' + post.slug + '/')
      })
    }
    if (dev) nuxt.options.watch.push(
      join(rootDir, 'content'), registry, join(rootDir, 'fixtures/interview/index.html'),
      /(^|\/)content\/(articles|projects)\//,
    )
  },
})
