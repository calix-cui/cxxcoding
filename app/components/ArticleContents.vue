<script setup lang="ts">
import type { Article } from '~~/shared/types/article'

const { items } = defineProps<{ items: Article['toc'] }>()
const expanded = shallowRef(false)
const active = shallowRef(items[0]?.id)
const route = useRoute()
let headings: HTMLElement[] = []

function updateSection() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  const target = headings.find(el => '#' + el.id === route.hash)
  if (bottom && target && target.getBoundingClientRect().top >= 0) active.value = target.id
  else if (bottom && window.scrollY > 0) active.value = headings.at(-1)?.id
  else active.value = (headings.findLast(el => el.getBoundingClientRect().top <= 60) || headings[0])?.id
}

onMounted(() => {
  headings = items.map(item => document.getElementById(item.id)).filter(el => el !== null)
  updateSection()
  window.addEventListener('scroll', updateSection, { passive: true })
})
watch(() => route.hash, updateSection)
onUnmounted(() => window.removeEventListener('scroll', updateSection))
</script>

<template>
  <nav class="contents" aria-label="文章目录">
    <h2>文章目录</h2>
    <button type="button" :aria-expanded="expanded" aria-controls="sections" @click="expanded = !expanded">
      文章目录
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path :d="expanded ? 'M3 3L13 13 M13 3L3 13' : 'M2 5L8 11L14 5'" />
      </svg>
    </button>
    <ol id="sections" :class="{ expanded }">
      <li v-for="item in items" :key="item.id" :class="{ nested: item.level > 2 }">
        <NuxtLink :to="{ hash: '#' + item.id }" replace :aria-current="active === item.id ? 'location' : undefined"
          @click="expanded = false">{{ item.title }}</NuxtLink>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.contents {
  grid-area: 2 / 2;
  position: sticky;
  top: 28px;
  align-self: start;
  max-height: calc(100svh - 56px);
  overflow: auto;
  color: var(--ui-text-muted);
  font-size: 16px;
}
h2 { color: var(--ui-text); border-bottom: var(--ui-line); padding: 8px 0 14px; font-size: 20px; }
button { display: none; }
ol { list-style: none; margin: 0; padding: 14px 0; }
.nested { padding-left: 16px; }
a { position: relative; display: block; padding: 9px 6px 9px 18px; }
a:focus-visible { outline-offset: -2px; }
a[aria-current="location"] { color: var(--ui-text); font-weight: bold; }
a[aria-current="location"]::before {
  content: "";
  position: absolute;
  width: 6px;
  height: 6px;
  left: 2px;
  top: calc(9px + .9em - 3px);
  background: var(--ui-focus);
}
@media (max-width: 1023px) {
  .contents { position: static; max-height: none; overflow: visible; border-bottom: var(--ui-line); font-size: 15px; }
  button { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 48px; }
  button svg { width: 16px; stroke: currentColor; stroke-width: 1.3; fill: none; margin-right: 4px; }
  h2, ol:not(.expanded) { display: none; }
  ol { padding-top: 0; }
}
</style>
