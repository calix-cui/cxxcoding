<script setup lang="ts">
import type { Article } from '~~/shared/types/article'

const route = useRoute()
const router = useRouter()
const loaders = import.meta.glob<Article>('#articles/posts/*.json', { import: 'default' })
const entry = Object.entries(loaders).find(([path]) => path.endsWith('/' + route.params.slug + '.json'))
if (!entry) throw createError({ statusCode: 404, fatal: true })
const post = await entry[1]()

useSeoMeta({ title: post.title + ' · CXXCODING', description: post.summary })

function returnToList(event: MouseEvent) {
  if (event.button || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return
  if (/^\/articles\/?(?:[?#]|$)/.test(history.state?.back || '')) {
    event.preventDefault()
    router.back()
  }
}
</script>

<template>
  <article class="wrap reading">
    <header>
      <NuxtLink class="jump" to="/articles/" @click.capture="returnToList">
        <span aria-hidden="true">←</span> 全部文章
      </NuxtLink>
      <h1>{{ post.title }}</h1>
      <div class="meta">
        <time :datetime="post.date">{{ post.date.replaceAll('-', '.') }}</time>
        <NuxtLink v-for="tag in post.tags" :key="tag" :to="{ path: '/articles/', query: { tag } }">{{ tag }}</NuxtLink>
        <span v-if="post.draft">草稿</span>
      </div>
    </header>
    <ArticleContents v-if="post.toc.length" :items="post.toc" />
    <ArticleBody :html="post.html" />
  </article>
</template>

<style scoped>
.reading {
  display: grid;
  grid-template-columns: minmax(0, 728px) minmax(184px, 1fr);
  column-gap: 7%;
  max-width: 1038px;
  padding-block: 28px 68px;
  overflow-wrap: anywhere;
}
header { grid-column: 1; padding-bottom: 28px; border-bottom: var(--ui-line); }
.jump { color: var(--ui-text-muted); font-size: 16px; }
h1 { margin-block: 22px; letter-spacing: .015em; }
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  color: var(--ui-text-muted);
  font: 16px/1.5 Georgia, var(--serif);
}
.meta a::before { content: "/"; margin-right: 24px; }
.meta span { color: var(--ui-focus); }
@media (max-width: 1023px) {
  .reading { display: block; max-width: 728px; }
}
@media (max-width: 767px) {
  .reading { padding-block: 16px 48px; }
  header { padding-bottom: 22px; }
  .jump { font-size: 15px; }
  h1 { margin-block: 16px; font-size: 26px; }
  .meta { gap: 6px 18px; font-size: 14px; }
  .meta a::before { margin-right: 18px; }
}
</style>
