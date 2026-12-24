<script setup lang="ts">
import type { LocationQueryValue } from 'vue-router'

useHead({ title: '文章 · CXXCODING' })
const route = useRoute()
const router = useRouter()
const search = useTemplateRef('search')
const keyword = shallowRef('')
const tag = shallowRef('')

const searchIndex = articles.map(({ slug, title, summary, tags }) => ({
  slug,
  title: title.toLowerCase(),
  summary: summary.toLowerCase(),
  tags: tags.map(label => label.toLowerCase()),
}))

function first(value: LocationQueryValue | LocationQueryValue[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ''
}

function readFilters() {
  const q = first(route.query.q)
  if (keyword.value.trim() !== q) keyword.value = q
  tag.value = first(route.query.tag)
}

function focusSearch() {
  if (route.hash === '#search') search.value?.focus()
}

// 静态页面不含查询参数，水合完成后再还原地址中的筛选条件。
onMounted(() => {
  readFilters()
  focusSearch()
})
watch(() => route.query, readFilters)
watch(() => route.hash, focusSearch)
watch([keyword, tag], ([raw, selected]) => {
  const q = raw.trim()
  if (q === first(route.query.q) && selected === first(route.query.tag)) return
  void router.replace({ query: { ...route.query, q: q || undefined, tag: selected || undefined } })
})

const tags = computed(() => {
  const labels = new Map<string, string>()
  for (const post of articles) {
    for (const label of post.tags) {
      const key = label.toLowerCase()
      if (!labels.has(key)) labels.set(key, label)
    }
  }
  return [...labels.values()]
})
const selectedTag = computed(() => tag.value.toLowerCase())
const filtered = computed(() => !!(keyword.value.trim() || tag.value))
const results = computed(() => {
  const word = keyword.value.trim().toLowerCase()
  return searchIndex.flatMap(({ slug, title, summary, tags }, index) => {
    if (selectedTag.value && !tags.includes(selectedTag.value)) return []
    if (word && !title.includes(word) && !summary.includes(word) && !tags.some(tag => tag.includes(word))) return []
    return [{ slug, index, post: articles[index]! }]
  })
})

function clearFilters() {
  keyword.value = ''
  tag.value = ''
  search.value?.focus()
}
</script>

<template>
  <div class="wrap interior">
    <header>
      <h1>文章</h1>
      <div class="search frame" role="search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 2H14V4H17V6H19V14H17V16H14V18H7V16H4V14H2V6H4V4H7Z M16 16L22 22" />
        </svg>
        <input id="search" ref="search" v-model="keyword" type="search"
          aria-label="搜索文章" placeholder="搜索标题、摘要或标签">
        <button v-if="keyword" type="button" aria-label="清空关键词" @click="keyword = ''; search?.focus()">×</button>
      </div>
    </header>
    <div class="filters">
      <div class="tags" role="group" aria-label="按标签筛选">
        <button v-for="label in ['', ...tags]" :key="label" type="button"
          :aria-pressed="selectedTag === label.toLowerCase()"
          @click="tag = selectedTag === label.toLowerCase() ? '' : label">
          {{ label || '全部' }}
        </button>
      </div>
      <span class="count" role="status">共 {{ results.length }} 篇</span>
    </div>
    <template v-if="results.length">
      <article v-for="{ post, index, slug } in results" :key="slug">
        <NuxtLink :to="'/articles/' + slug + '/'" class="post" :aria-label="post.title">
          <ArticleCover class="cover" :cover="post.cover" :index="index" />
          <div class="copy">
            <h2>{{ post.title }}</h2>
            <p>{{ post.summary }}</p>
            <div class="meta">
              <time :datetime="post.date">{{ post.date.replaceAll('-', '.') }}</time>
              <span v-for="label in post.tags" :key="label">{{ label }}</span>
              <small v-if="post.draft">草稿</small>
            </div>
          </div>
          <span class="arrow" aria-hidden="true">→</span>
        </NuxtLink>
      </article>
      <button v-if="filtered" type="button" class="jump" @click="clearFilters">
        <span aria-hidden="true">←</span> 清空筛选
      </button>
    </template>
    <div v-else class="empty">
      <div class="scene" aria-hidden="true" />
      <template v-if="filtered">
        <h2>没有找到相关文章</h2>
        <p>换个关键词，或清空筛选再看看。</p>
        <button type="button" class="frame" @click="clearFilters">清空筛选</button>
      </template>
      <h2 v-else>暂未发布文章</h2>
    </div>
  </div>
</template>

<style scoped>
header, .filters, .search, .tags, .meta { display: flex; align-items: center; }
header, .filters { justify-content: space-between; gap: 24px; }
.frame, .tags button { position: relative; isolation: isolate; }
.frame::before, .frame::after, .tags button[aria-pressed="true"]::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--ui-control-border);
  clip-path: polygon(
    0 4px, 4px 4px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px,
    100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 100%,
    4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px)
  );
}
.frame::after { inset: 1px; background: var(--ui-canvas); }
.search { width: min(100%, 420px); padding-left: 14px; }
.search svg { flex: none; width: 19px; height: 19px; fill: none; stroke: var(--ui-text-muted); stroke-width: 1.8; }
input {
  flex: 1;
  min-width: 0;
  height: 48px;
  padding: 0 12px;
  font-size: 17px;
  border: 0;
  background: none;
  scroll-margin-top: 208px;
}
input::placeholder { color: var(--ui-text-muted); }
input::-webkit-search-cancel-button { display: none; }
input:focus-visible { outline: none; }
.search:focus-within { outline: var(--ui-focus-ring); outline-offset: var(--ui-focus-offset); }
.search button { width: var(--ui-control-height); min-height: var(--ui-control-height); font: 24px serif; }
.filters {
  color: var(--ui-text-muted);
  font-size: 16px;
  margin-top: 34px;
  padding-bottom: 24px;
  border-bottom: var(--ui-control-line);
}
.count { flex: none; }
.tags { gap: 4px 12px; flex-wrap: wrap; min-width: 0; }
.tags button {
  min-height: var(--ui-control-height);
  min-width: var(--ui-control-height);
  padding: 0 20px;
  overflow-wrap: anywhere;
}
.tags button[aria-pressed="true"] { color: var(--ui-canvas); font-weight: bold; }
.tags button[aria-pressed="true"]::before { inset-block: 5px; background: var(--ui-action); }
.post {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr) 32px;
  gap: 28px;
  align-items: center;
  min-height: 155px;
  padding-block: 24px;
  border-bottom: var(--ui-line);
  overflow-wrap: anywhere;
}
.cover { width: 190px; height: 90px; }
.copy { display: flex; flex-direction: column; gap: 6px; }
.copy h2 { font-size: 24px; }
p, .meta, .arrow { color: var(--ui-text-muted); }
p { font-size: 17px; }
.meta { flex-wrap: wrap; gap: 4px 20px; font: 15px/1.5 Georgia, var(--serif); }
.meta span::before { content: "/"; margin-right: 20px; }
.meta small { color: var(--ui-focus); font-size: 13px; }
.arrow { font: 22px serif; }
.jump { margin-top: 28px; font-size: 15px; }
@media (hover: hover) {
  .post:hover { text-decoration: none; }
  .post:hover h2, .jump:hover, .tags button:hover:not([aria-pressed="true"]) { text-decoration: underline; }
}
.empty { padding-top: 68px; text-align: center; }
.empty .scene {
  width: min(100%, 308px);
  aspect-ratio: 308 / 95;
  margin-inline: auto;
  --scene-width: 272%; --scene-height: 585%; --scene-x: 24%;
  --scene-day: 38.75%; --scene-night: 99%;
}
.empty h2 { margin-block: 26px 12px; font-size: 28px; }
.empty button { margin-top: 28px; width: 140px; min-height: 46px; font-size: 17px; }
@media (max-width: 767px) {
  header { display: grid; grid-template-columns: 100%; }
  .search { width: 100%; }
  input { font-size: 16px; }
  .filters { margin-top: 16px; padding-bottom: 14px; font-size: 14px; }
  .tags { column-gap: 6px; }
  .tags button { padding-inline: 16px; }
  .count { position: absolute; clip-path: inset(50%); }
  .post { display: block; min-height: 149px; padding-block: 12px 20px; }
  .cover, .arrow { display: none; }
  .copy { gap: 8px; }
  .copy h2 { font-size: 21px; }
  p { font-size: 15px; line-height: 1.6; }
  .meta { order: -1; column-gap: 16px; font-size: 13px; }
  .meta span::before { margin-right: 16px; }
  .jump { margin-top: 24px; }
  .empty { padding-top: 40px; }
  .empty .scene { width: min(100%, 210px); aspect-ratio: 210 / 73; }
  .empty h2 { font-size: 22px; margin-block: 20px 16px; }
  .empty button { margin-top: 32px; }
}
</style>
