/// <reference types="node" />
import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { buildArticles } from '../lib/articles.ts'

export default defineNuxtModule({
  setup(_, nuxt) {
    const { dev, rootDir } = nuxt.options
    const source = join(rootDir, 'content/articles')
    const dir = join(rootDir, '.data', dev ? 'articles-dev' : 'articles-build')
    nuxt.options.alias['#articles'] = dir
    const posts = buildArticles(source, dir, dev)
    nuxt.hook('nitro:config', (config) => {
      config.publicAssets ||= []
      config.publicAssets.push({ dir: join(dir, 'media'), baseURL: '/_articles/media', maxAge: 0 })
    })
    nuxt.hook('prerender:routes', ({ routes }) => {
      for (const post of posts) routes.add('/articles/' + post.slug + '/')
    })
    if (dev) nuxt.options.watch.push(source, /(^|\/)content\/articles\//)
  },
})
