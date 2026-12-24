<script setup lang="ts">
useHead({ title: '关于 · CXXCODING' })
</script>

<template>
  <div class="wrap about">
    <h1>关于</h1>
    <div class="scene" role="img" aria-label="江边书斋，一只猫坐在窗前" />
    <div class="bio">
      <h2>你好，我是 CXXCODING。</h2>
      <p>这里记录我在写代码时遇到的问题，<br>也放一些可以直接使用的小项目。</p>
      <p>这里的主题包括 Python、Vue 和数据库。</p>
      <div class="links">
        <NuxtLink class="jump" to="/articles/">阅读文章 →</NuxtLink>
        <NuxtLink class="jump" to="/projects/">浏览项目 →</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about {
  display: grid;
  grid-template-columns: 1fr 48.7%;
  grid-template-rows: auto 1fr;
  gap: 54px 28px;
  padding-block: clamp(64px, 6.3vw, 91px);
}
h1 { margin-top: 20px; }
h2 { font-size: 30px; letter-spacing: 0; }
.scene { grid-area: 1 / 2 / 3 / 3; --scene-width: 272%; min-height: 450px; aspect-ratio: 561 / 493; width: 100%; }
p { color: var(--ui-text-muted); margin-top: 34px; font-size: 21px; }
.links { display: flex; gap: 54px; margin-top: 90px; }
@media (max-width: 1023px) {
  .about { display: block; padding-block: 32px 56px; }
  .scene { min-height: 0; aspect-ratio: 350 / 201; --scene-width: 173.36%; margin: 26px 0 38px; }
  h1 { margin: 0; }
  h2 { font-size: 23px; }
  p { font-size: 17px; margin-top: 24px; }
  .links { margin-top: 52px; }
}
</style>
