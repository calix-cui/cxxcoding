<script setup lang="ts">
import type { Component } from 'vue'
import type { Project, Theme } from '~~/shared/types/project'

const { project } = defineProps<{ project: Project }>()
defineEmits<{ retry: [] }>()

const mode = useColorMode()
const theme = computed<Theme>(() => mode.value === 'dark' ? 'dark' : 'light')
const state = shallowRef<'loading' | 'ready' | 'failed'>('loading')
const tool = shallowRef<Component>()
const frame = useTemplateRef('frame')
const embed = shallowRef<URL>()
let timeout: number
let disposed = false

function sendTheme() {
  if (state.value === 'ready' && embed.value) {
    frame.value?.contentWindow?.postMessage({ type: 'cxxcoding:theme', theme: theme.value }, embed.value.origin)
  }
}

function ready() {
  if (disposed || state.value === 'failed') return
  window.clearTimeout(timeout)
  state.value = 'ready'
  sendTheme()
}

function failed() {
  if (disposed) return
  state.value = 'failed'
  window.clearTimeout(timeout)
  window.removeEventListener('message', receive)
}

function receive({ source, origin, data }: MessageEvent) {
  if (!source || frame.value?.contentWindow !== source || origin !== embed.value?.origin) return
  if (!data || typeof data !== 'object' || Array.isArray(data) || Object.keys(data).length !== 1) return
  if (data.type === 'cxxcoding:ready') ready()
  if (data.type === 'cxxcoding:failed') failed()
}

onMounted(async () => {
  timeout = window.setTimeout(failed, 10_000)
  if (project.target.kind === 'embed') {
    // 先监听消息再挂载 iframe，加载完成不代表应用已就绪。
    window.addEventListener('message', receive)
    embed.value = new URL(project.target.embedUrl, location.origin)
    return
  }
  try {
    const { loaders } = await import('#projects/loaders')
    const load = loaders[project.entry]
    if (!load) return failed()
    const module = await load()
    if (!disposed && state.value === 'loading') tool.value = module.default
  }
  catch { failed() }
})
watch(theme, sendTheme)
onErrorCaptured(() => {
  failed()
  return false
})
onBeforeUnmount(() => {
  disposed = true
  window.clearTimeout(timeout)
  window.removeEventListener('message', receive)
})
</script>

<template>
  <div class="runtime" :class="project.layout" :aria-busy="state === 'loading'">
    <div v-if="state === 'failed'" class="failure">
      <h2 role="alert">项目加载失败</h2>
      <p>请重试，或返回项目列表。</p>
      <div class="actions">
        <button type="button" @click="$emit('retry')">重试</button>
        <NuxtLink class="jump" to="/projects/">全部项目 →</NuxtLink>
      </div>
    </div>
    <template v-else>
      <div v-if="state === 'loading'" class="loading" role="status">正在加载项目…</div>
      <div :inert="state === 'loading'" :class="{ pending: state === 'loading' }">
        <iframe v-if="embed" ref="frame" :title="project.title" :src="embed.href" referrerpolicy="no-referrer" />
        <component :is="tool" v-else-if="tool" :theme="theme" @ready="ready" @failed="failed" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.runtime { --height: 382px; position: relative; }
.agent { --height: clamp(560px, 100svh - 350px, 720px); }
iframe { display: block; width: 100%; height: var(--height); border: 0; }
.pending { visibility: hidden; position: absolute; inset: 0; }
.loading, .failure {
  min-height: var(--height);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: var(--ui-text-muted);
  border: var(--ui-control-line);
}
h2 { color: var(--ui-text); }
p { margin: 22px 0 32px; }
.actions { display: flex; align-items: center; gap: 24px; }
button { font-size: 17px; padding: 0 32px; min-height: 46px; color: var(--ui-canvas); background: var(--ui-text); }
@media (max-width: 767px) {
  .runtime { --height: 329px; }
  .agent { --height: clamp(540px, 100svh - 226px, 720px); }
  .actions { gap: 16px; }
  .jump, button { font-size: 15px; }
}
</style>
