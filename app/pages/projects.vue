<script setup lang="ts">
useHead({ title: '独立项目 · CXXCODING' })
</script>

<template>
  <div class="wrap interior">
    <h1>独立项目</h1>
    <div class="collection">
      <DevOnly>
        <img src="~/assets/tomato.svg" width="68" height="68" alt="">
        <h2>像素番茄钟</h2>
        <p>选一件事，专注 25 分钟，再休息片刻。</p>
        <small>设计稿预览，计时器暂未开放。</small>
        <template #fallback>
          <div class="scene" aria-hidden="true" />
          <h2>暂未发布项目</h2>
          <p>可以先去看看最近的文章。</p>
        </template>
      </DevOnly>
      <NuxtLink class="jump" to="/articles/">查看文章 →</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.collection { text-align: center; padding-block: 72px; }
.scene {
  width: min(100%, 308px);
  aspect-ratio: 308 / 95;
  margin-inline: auto;
  --scene-width: 272%; --scene-height: 585%; --scene-x: 24%;
  --scene-day: 38.75%; --scene-night: 99%;
}
h2 { margin-block: 24px 12px; }
p, small { color: var(--ui-text-muted); }
small { display: block; }
.jump { margin-top: 28px; }
</style>
