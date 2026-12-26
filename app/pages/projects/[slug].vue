<script setup lang="ts">
import type { Project } from '~~/shared/types/project'

const route = useRoute()
const files = import.meta.glob<Project>('#projects/posts/*.json', { import: 'default' })
const entry = Object.entries(files).find(([path]) => path.endsWith('/' + route.params.slug + '.json'))
if (!entry) throw createError({ statusCode: 404, fatal: true })
const project = await entry[1]()
const agent = project.layout === 'agent'
const guide = useTemplateRef<HTMLDialogElement>('guide')
const attempt = shallowRef(0)

useSeoMeta({ title: project.title + ' · CXXCODING', description: project.summary })
</script>

<template>
  <article class="wrap project" :class="{ agent }">
    <header>
      <NuxtLink to="/projects/" class="jump">← 全部项目</NuxtLink>
      <div class="name">
        <h1>{{ project.title }}</h1>
        <small v-if="project.draft">草稿</small>
      </div>
      <div v-if="agent || project.target.kind === 'embed'" class="links">
        <button v-if="agent" type="button" @click="guide?.showModal()">使用说明</button>
        <a v-if="project.target.kind === 'embed'" :href="project.target.standaloneUrl"
          target="_blank" rel="noopener noreferrer">独立打开 ↗</a>
      </div>
    </header>

    <ProjectRunner :key="attempt" :project="project" @retry="attempt++" />

    <component :is="agent ? 'dialog' : 'section'" ref="guide" aria-labelledby="instructions" class="guide">
      <div class="caption">
        <h2 id="instructions">使用说明</h2>
        <a v-if="project.sourceUrl" :href="project.sourceUrl" target="_blank" rel="noopener noreferrer">查看源码 ↗</a>
        <button v-if="agent" type="button" aria-label="关闭说明" @click="guide?.close()">×</button>
      </div>
      <ArticleBody :html="project.html" />
      <button v-if="agent" type="button" class="resume" @click="guide?.close()">返回项目</button>
    </component>
  </article>
</template>

<style scoped>
.project { padding-block: 26px 56px; overflow-wrap: anywhere; }
header { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 18px 12px; margin-bottom: 32px; }
.jump { grid-column: 1/-1; justify-self: start; font-size: 16px; color: var(--ui-text-muted); }
.name, .links, .caption { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
h1 { font-size: 36px; }
small { font-size: 14px; color: var(--ui-focus); }
.links, .guide a { font-size: 16px; color: var(--ui-action); }
.links a, button, .guide a { display: inline-flex; align-items: center; min-height: 44px; }
button:hover { text-decoration: underline; }
section.guide { padding-top: 36px; }
.caption h2 { font-size: 24px; margin-right: auto; }
.guide .prose { padding-top: 12px; color: var(--ui-text-muted); font-size: 18px; }
.agent header { padding-bottom: 18px; border-bottom: var(--ui-line); gap: 10px; }
.agent { padding-bottom: 40px; }
dialog {
  background: var(--ui-canvas);
  color: var(--ui-text);
  padding: 28px 36px 36px;
  border: var(--ui-control-line);
  width: min(100% - 32px, 600px);
  max-height: 85svh;
}
dialog::backdrop { background: rgb(6 17 22 / 50%); }
.caption button { font-size: 26px; width: 44px; justify-content: center; }
.resume {
  background: var(--ui-text);
  color: var(--ui-canvas);
  font-size: 16px;
  margin-top: 32px;
  padding: 0 24px;
}
@media (max-width: 767px) {
  .project { padding-block: 16px 38px; }
  header, .agent header { margin-bottom: 20px; gap: 12px 4px; }
  .jump { grid-column: 1; font-size: 15px; }
  .name { grid-area: 2 / 1 / 3 / -1; gap: 12px; }
  .links { grid-area: 1 / 2; gap: 12px; font-size: 14px; }
  .links a, button, .guide a { white-space: nowrap; }
  .agent header { padding-bottom: 16px; }
  h1 { font-size: 27px; }
  .caption { gap: 8px; }
  .caption h2 { font-size: 21px; }
  section.guide { padding-top: 28px; }
  .guide a { font-size: 15px; }
  .guide .prose { font-size: 16px; line-height: 1.9; padding-top: 8px; }
  dialog { padding: 16px 20px 24px; }
}
@media (max-width: 359px) {
  .links { gap: 8px; font-size: 13px; }
  .jump { font-size: 14px; }
}
</style>
