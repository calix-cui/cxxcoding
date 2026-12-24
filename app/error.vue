<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const missing = computed(() => error.statusCode === 404)
useHead(() => ({
  title: missing.value ? '404 · 找不到这个页面' : '页面暂时无法打开',
  meta: [{ name: 'robots', content: 'noindex' }],
}))
</script>

<template>
  <SiteFrame>
    <div class="wrap lost">
      <div class="message">
        <div class="scene bridge" aria-hidden="true" />
        <h1 v-if="missing">
          <span class="sr-only">404</span>
          <PixelText text="404" />
          找不到这个页面
        </h1>
        <h1 v-else>页面暂时无法打开</h1>
        <p>{{ missing ? '链接可能有误，或内容已撤回。' : '请稍后再试。' }}</p>
      </div>
      <div class="links">
        <a href="/">返回首页</a>
        <a href="/articles/">查看文章</a>
      </div>
    </div>
  </SiteFrame>
</template>

<style scoped>
.lost { padding-block: 82px; text-align: center; }
.message { position: relative; isolation: isolate; padding-top: 66px; min-height: 382px; }
.scene { position: absolute; inset: 0; z-index: -1; }
h1 { font-size: 29px; }
h1 svg { display: block; margin: 0 auto 46px; width: 204px; }
p { margin-top: 16px; font-size: 18px; color: var(--ui-text-muted); }
.links { display: flex; justify-content: center; gap: 22px; margin-top: 56px; }
.links a {
  display: grid;
  place-items: center;
  width: 135px;
  min-height: 48px;
  border: var(--ui-control-line);
  font-size: 17px;
}
.links a:first-child { background: var(--ui-text); border-color: var(--ui-text); color: var(--ui-canvas); }
@media (max-width: 767px) {
  .lost { width: 100%; padding-block: 12vh 68px; }
  .message { display: flex; flex-direction: column; align-items: center; min-height: auto; padding-top: 0; }
  .scene.bridge {
    position: static;
    order: 1;
    width: 100%;
    aspect-ratio: 390 / 149;
    --scene-width: 118%;
    background-image: url("../docs/UI设计/素材/书斋昼夜.png");
    mask-image: linear-gradient(transparent, black 26%, black 82%, transparent);
    margin-top: 64px;
  }
  h1 { font-size: 25px; }
  h1 svg { width: 140px; margin-bottom: 42px; }
  p { font-size: 16px; margin-top: 22px; }
  .links { margin: 44px 16px 0; }
}
</style>
