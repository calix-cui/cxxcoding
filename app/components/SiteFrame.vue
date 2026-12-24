<script setup lang="ts">
const route = useRoute()
const error = useError()
const home = computed(() => !error.value && route.path === '/')
const theme = useColorMode()
const links = [
  { title: '首页', to: '/' },
  { title: '文章', to: '/articles/' },
  { title: '项目', to: '/projects/' },
  { title: '关于', to: '/about/' },
]

function toggleTheme() {
  theme.preference = theme.value === 'dark' ? 'light' : 'dark'
}

// 页内移动不增加浏览历史，返回时仍能恢复文章列表的位置。
function jumpTo(id: 'top' | 'main') {
  const target = document.getElementById(id)
  target?.focus({ preventScroll: true })
  target?.scrollIntoView()
}

function focusSearch(event: MouseEvent) {
  if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
  const input = document.getElementById('search')
  if (input) {
    event.preventDefault()
    input.focus()
  }
}
</script>

<template>
  <div id="top" class="site" tabindex="-1">
    <a class="skip" href="#main" @click.prevent="jumpTo('main')">跳到正文</a>
    <header class="wrap masthead" :class="{ home }">
      <NuxtLink to="/" class="logo" :external="!!error" :prefetch="!error" aria-label="CXXCODING 首页">
        <img src="/cat.svg" width="40" height="40" alt="">
        <PixelText v-if="!home" text="CXXCODING" class="wordmark" />
      </NuxtLink>
      <nav aria-label="主导航">
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to" :external="!!error" :prefetch="!error"
          :class="{ current: !error && link.to !== '/' && route.path.startsWith(link.to) }">
          {{ link.title }}
        </NuxtLink>
      </nav>
      <div class="tools">
        <NuxtLink to="/articles/#search" :external="!!error" :prefetch="!error" aria-label="搜索文章"
          @click.capture="focusSearch">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 2H14V4H17V6H19V14H17V16H14V18H7V16H4V14H2V6H4V4H7Z M16 16L22 22" />
          </svg>
        </NuxtLink>
        <button type="button" aria-label="切换昼夜主题" @click="toggleTheme">
          <svg class="moon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3V4H9V10H11V13H14V15H20V13H22V16H20V19H17V21H8V19H5V16H3V8H5V5H8V3Z M18 2V8 M15 5H21" />
          </svg>
          <svg class="sun" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 7H15V9H17V15H15V17H9V15H7V9H9Z M12 0V4 M12 20V24 M0 12H4 M20 12H24 M4 4L6.5 6.5 M17.5 17.5L20 20 M4 20L6.5 17.5 M17.5 6.5L20 4" />
          </svg>
        </button>
      </div>
    </header>
    <main id="main" tabindex="-1">
      <slot />
    </main>
    <footer class="wrap">
      <small>© {{ new Date().getFullYear() }}　CXXCODING</small>
      <a href="#top" @click.prevent="jumpTo('top')">回到顶部 ↑</a>
    </footer>
  </div>
</template>

<style scoped>
.site { min-height: 100svh; display: flex; flex-direction: column; outline: none; }
main { flex: 1; outline: none; }
.skip { position: absolute; left: 20px; top: -80px; z-index: 2; padding: 6px; background: var(--ui-canvas); }
.skip:focus { top: 10px; }
.masthead, nav, .tools, footer { display: flex; align-items: center; }
.masthead { height: 86px; border-bottom: var(--ui-line); z-index: 1; }
.home { border-color: transparent; }
.masthead a, button, footer a {
  min-width: var(--ui-control-height);
  min-height: var(--ui-control-height);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.logo { gap: 14px; margin-right: auto; }
.wordmark { width: 156px; }
nav { gap: 34px; font-size: 18px; letter-spacing: .1em; font-weight: bold; }
nav a { position: relative; }
nav a:is([aria-current="page"], .current)::after {
  content: "";
  position: absolute;
  bottom: -1px;
  width: 5px;
  height: 5px;
  background: var(--ui-focus);
}
.tools { margin-left: 38px; gap: 7px; }
.tools svg { width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-width: 1.8; }
.sun, .dark .moon { display: none; }
.dark .sun { display: block; }
footer {
  justify-content: space-between;
  min-height: 72px;
  border-top: var(--ui-line);
  color: var(--ui-text-muted);
  font-size: 15px;
}
small { font: 13px Georgia, serif; letter-spacing: .045em; }
@media (max-width: 767px) {
  .masthead { height: 64px; }
  .masthead .logo { margin-left: -11px; }
  .logo img { width: 28px; height: 28px; }
  .wordmark { display: none; }
  nav { font-size: 15px; letter-spacing: .06em; gap: clamp(2px, 13vw - 43px, 14px); }
  nav a:is([aria-current="page"], .current)::after { bottom: 3px; }
  .tools { margin-left: auto; gap: 4px; }
  .tools svg { width: 19px; height: 19px; }
  footer { min-height: 57px; font-size: 13px; }
  small { font-size: 12px; }
}
@media (max-width: 359px) {
  .masthead { height: auto; flex-wrap: wrap; padding-top: 6px; }
  nav { order: 1; width: 100%; justify-content: space-between; }
}
</style>
