<script setup lang="ts">
import { projects } from '~/utils/projects'

useHead({ title: '独立项目 · CXXCODING' })
</script>

<template>
  <div class="wrap interior">
    <header class="heading">
      <h1>独立项目</h1>
      <span v-if="projects.length" class="count">共 {{ projects.length }} 个项目</span>
    </header>
    <article v-for="project in projects" :key="project.slug" class="project">
      <NuxtLink class="entry" :to="'/projects/' + project.slug + '/'" :aria-label="project.title">
        <ProjectPreview class="picture" :project="project" />
        <div class="info">
          <div class="identity">
            <h2>{{ project.title }}<small v-if="project.draft">草稿</small></h2>
            <div class="details">
              <strong>{{ project.layout === 'agent' ? 'Agent' : '工具' }}</strong>
              <span v-if="project.stack.length">{{ project.stack.join('  /  ') }}</span>
            </div>
          </div>
          <p class="summary">{{ project.summary }}</p>
          <span class="jump">打开项目 <span aria-hidden="true">→</span></span>
        </div>
      </NuxtLink>
    </article>
    <div v-if="!projects.length" class="empty">
      <div class="scene" aria-hidden="true" />
      <h2>暂未发布项目</h2>
      <p class="summary">可以先去看看最近的文章。</p>
      <NuxtLink class="browse" to="/articles/">查看文章</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.heading, .details { display: flex; align-items: center; }
.heading { justify-content: space-between; }
.count, .summary, .details { color: var(--ui-text-muted); }
.count, .details { font-size: 16px; }
.project { padding-top: 48px; }
.project + .project { margin-top: 48px; border-top: var(--ui-line); }
.entry {
  display: grid;
  grid-template-columns: 39.4% minmax(0, 1fr);
  gap: 4.5%;
  overflow-wrap: anywhere;
}
.picture { width: 100%; aspect-ratio: 454 / 202; }
.info { display: flex; flex-direction: column; align-items: flex-start; padding-top: 5px; }
h2 { font-size: 28px; }
small { margin-left: 16px; font-size: 14px; font-weight: normal; color: var(--ui-focus); }
.details { margin-top: 10px; gap: 10px; flex-wrap: wrap; }
.details strong { color: var(--ui-action); }
.details span { font-family: Georgia, var(--serif); white-space: pre-wrap; }
.details span::before { content: "·"; margin-right: 10px; }
.summary { margin-top: 19px; font-size: 18px; }
.jump { margin-top: auto; font-size: 16px; }
.jump span { font: 20px serif; }
@media (hover: hover) {
  .entry:hover { text-decoration: none; }
  .entry:hover h2, .entry:hover .jump { text-decoration: underline; }
}
.empty { padding-top: 110px; text-align: center; }
.empty .scene {
  width: min(100%, 308px);
  aspect-ratio: 308 / 95;
  margin-inline: auto;
  --scene-width: 272%; --scene-height: 585%; --scene-x: 24%;
  --scene-day: 38.75%; --scene-night: 99%;
}
.empty h2 { margin: 26px 0 12px; }
.empty p { margin: 0; font-size: 17px; }
.browse {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 132px;
  min-height: 46px;
  margin-top: 28px;
  font-size: 17px;
  border: var(--ui-control-line);
}
.browse::before, .browse::after {
  content: "";
  position: absolute;
  inset-block: 3px;
  width: 4px;
  border: var(--ui-control-line);
  background: var(--ui-canvas);
}
.browse::before { left: -5px; border-right: 0; }
.browse::after { right: -5px; border-left: 0; }
.browse:focus-visible { outline-offset: 6px; }
@media (max-width: 767px) {
  .count { display: none; }
  .project { padding-top: 32px; }
  .heading + .project { padding-top: 22px; }
  .project + .project { margin-top: 16px; }
  .entry { display: block; }
  .picture { aspect-ratio: 350 / 149; }
  .info { padding-top: 16px; }
  .identity { display: flex; align-items: center; justify-content: space-between; width: 100%; flex-wrap: wrap; gap: 6px 12px; }
  h2 { font-size: 23px; }
  small { font-size: 12px; margin-left: 8px; }
  .details { font-size: 13px; margin-top: 0; }
  .summary { margin-top: 10px; font-size: 16px; line-height: 1.6; }
  .jump { margin-top: 18px; }
  .empty .scene { width: 210px; aspect-ratio: 210 / 73; }
  .empty h2 { font-size: 22px; margin-block: 20px 16px; }
  .empty p { font-size: 15px; }
}
</style>
