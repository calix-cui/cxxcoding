<script setup lang="ts">
import { projects } from '~/utils/projects'

const latest = articles.slice(0, 3)
const featured = projects[0]
</script>

<template>
  <div>
    <div class="hero">
      <div aria-hidden="true" class="scene" />
      <div class="wrap intro">
        <h1>
          <span class="sr-only">CXXCODING</span>
          <PixelText text="CXXCODING" />
        </h1>
        <p>写代码，记笔记，做点小东西。</p>
      </div>
    </div>
    <div class="wrap shelves">
      <section>
        <header>
          <h2>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 18 7 3H23L19 19H5L4 21H18V23H3L1 21V19Z M10 4 7 18 M13 7H19 M12 10H18" />
            </svg>
            最新文章
          </h2>
          <NuxtLink to="/articles/">全部文章 <span aria-hidden="true">→</span></NuxtLink>
        </header>
        <NuxtLink v-for="(post, index) in latest" :key="post.slug"
          :to="'/articles/' + post.slug + '/'" class="post">
          <ArticleCover class="thumbnail" :cover="post.cover" :index="index" />
          <div>
            <strong>{{ post.title }}</strong>
            <small>
              <time :datetime="post.date">{{ post.date.replaceAll('-', '.') }}</time>
              <template v-if="post.tags.length"><span>/</span>{{ post.tags[0] }}</template>
              <span v-if="post.draft" class="draft">草稿</span>
            </small>
          </div>
        </NuxtLink>
        <p v-if="!latest.length" class="empty">暂未发布文章。</p>
      </section>
      <section v-if="featured">
        <header>
          <h2>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 6H6L8 3H15L18 6H22V21H2Z M2 10H22 M12 9V14" />
            </svg>
            独立项目
          </h2>
          <NuxtLink to="/projects/">全部项目 <span aria-hidden="true">→</span></NuxtLink>
        </header>
        <NuxtLink :to="'/projects/' + featured.slug + '/'" class="poster">
          <ProjectPreview :project="featured" compact class="preview" />
          <strong>{{ featured.title }} <span aria-hidden="true">→</span></strong>
          <small v-if="featured.draft">草稿</small>
        </NuxtLink>
      </section>
    </div>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  margin-top: -47px;
  height: min(31.32vw, 640px);
}
.hero .scene {
  position: absolute;
  inset: 0;
  mask-image: linear-gradient(transparent, black 10%, black 91%, transparent);
}
.intro {
  position: relative;
  top: 35%;
  padding-left: 2px;
}
h1 svg { display: block; width: min(28.13vw, 405px); }
.intro p {
  margin: clamp(10px, 1.1vw, 16px) 0 0 2px;
  font-size: clamp(16px, 1.46vw, 21px);
  letter-spacing: .14em;
}
.shelves { margin-block: 20px 38px; }
.shelves:has(section + section) { display: grid; grid-template-columns: 698fr 390fr; gap: 5.55%; }
header, h2, header a, .post { display: flex; align-items: center; }
header {
  height: 63px;
  border-bottom: var(--ui-control-line);
  justify-content: space-between;
}
h2 { gap: 11px; }
h2 svg { width: 25px; height: 25px; fill: none; stroke: currentColor; stroke-width: 1.6; }
header a { color: var(--ui-text-muted); min-height: var(--ui-control-height); font-size: 16px; gap: 8px; }
header span { font: 20px serif; }
.post { gap: 28px; min-height: 104px; padding-block: 10px; line-height: 1.4; overflow-wrap: anywhere; }
.post + .post { border-top: var(--ui-line); }
.thumbnail { width: 174px; height: 72px; flex: none; }
strong { font-size: 22px; }
small {
  display: block;
  font: 15px Georgia, serif;
  margin-top: 12px;
  color: var(--ui-text-muted);
}
small span { margin: 0 1.5em; }
small .draft { color: var(--ui-focus); margin-right: 0; }
.poster {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 34px;
  min-height: 254px;
  padding: 30px 14px 20px;
  overflow-wrap: anywhere;
  text-align: center;
  margin-top: 30px;
  background: var(--ui-control-border);
  position: relative;
  isolation: isolate;
  --step: 8px;
}
.poster, .poster::before {
  clip-path: polygon(
    0 var(--step), var(--step) var(--step), var(--step) 0,
    calc(100% - var(--step)) 0, calc(100% - var(--step)) var(--step), 100% var(--step),
    100% calc(100% - var(--step)), calc(100% - var(--step)) calc(100% - var(--step)),
    calc(100% - var(--step)) 100%, var(--step) 100%, var(--step) calc(100% - var(--step)), 0 calc(100% - var(--step))
  );
}
.poster::before { content: ""; position: absolute; inset: 1px; background: var(--ui-canvas); z-index: -1; }
.poster:focus-visible { background: var(--ui-focus); }
.poster:focus-visible::before { inset: 3px; }
.poster .preview { height: 90px; }
.poster small { position: absolute; right: 12px; top: 10px; margin: 0; color: var(--ui-focus); font-size: 13px; }
.poster strong { letter-spacing: .05em; }
.empty { padding-block: 40px; color: var(--ui-text-muted); }
@media (max-width: 1023px) {
  .shelves:has(section + section) { grid-template-columns: 1fr; gap: 16px; }
  .poster { min-height: 180px; margin-top: 20px; gap: 10px; }
  .poster .preview { height: 55px; }
}
@media (max-width: 767px) {
  .hero { margin-top: 0; height: calc(70px + 38.72vw); }
  .hero .scene { top: 70px; --scene-width: 119.35%; }
  .intro { top: 29px; padding-left: 1px; }
  h1 svg { width: min(229px, 80%); }
  .intro p { color: var(--ui-text-muted); font-size: 14px; margin: 12px 0 0; letter-spacing: .06em; }
  .shelves { margin-block: 10px 32px; }
  .shelves:has(section + section) { gap: 8px; }
  header { height: 51px; }
  header a { font-size: 14px; }
  h2 svg { width: 21px; height: 21px; }
  .post { min-height: 82px; gap: 14px; }
  .thumbnail { width: 88px; height: 48px; }
  strong { font-size: 17px; }
  small { font-size: 12px; margin-top: 6px; }
  small span { margin: 0 1em; }
  .poster { min-height: 150px; gap: 16px; }
  .poster strong { font-size: 19px; }
}
</style>
