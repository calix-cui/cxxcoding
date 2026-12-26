<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef } from 'vue'
import PixelText from '~/components/PixelText.vue'

defineProps<{ theme: 'light' | 'dark' }>()
const emit = defineEmits<{ ready: [], failed: [] }>()

const duration = 25 * 60 * 1000
const remaining = shallowRef(duration)
const state = shallowRef<'idle' | 'running' | 'paused' | 'done'>('idle')
const labels = { idle: '专注时间', running: '专注中', paused: '已暂停', done: '休息一下' }
const action = computed(() => state.value === 'running' ? '暂停' : state.value === 'paused' ? '继续' : '开始')
const clock = computed(() => {
  const seconds = Math.ceil(remaining.value / 1000)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}` as `${number}:${number}`
})

let deadline = 0
let timer: number

// 按截止时间校准，后台标签页延迟回调时也不会漏算时间。
function tick() {
  remaining.value = Math.max(0, deadline - Date.now())
  if (!remaining.value) state.value = 'done'
  else if (state.value === 'running') timer = window.setTimeout(tick, remaining.value % 1000 || 1000)
}

function toggle() {
  if (state.value === 'running') {
    window.clearTimeout(timer)
    state.value = 'paused'
    tick()
    return
  }
  deadline = Date.now() + (remaining.value || duration)
  state.value = 'running'
  tick()
}

function reset() {
  window.clearTimeout(timer)
  state.value = 'idle'
  remaining.value = duration
}

onMounted(() => emit('ready'))
onUnmounted(() => window.clearTimeout(timer))
</script>

<template>
  <div class="timer" :class="theme">
    <div class="scene bridge" aria-hidden="true" />
    <p class="state" role="status">
      <img src="/_projects/previews/tomato.svg" width="40" height="40" alt="">
      {{ labels[state] }}
    </p>
    <div class="clock" role="timer">
      <span class="sr-only">{{ clock }}</span>
      <PixelText :text="clock" />
    </div>
    <div class="actions">
      <button class="primary" type="button" @click="toggle">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
          <path :d="state === 'running' ? 'M3 2H7V14H3Z M9 2H13V14H9Z' : 'M3 1L14 8L3 15Z'" />
        </svg>
        {{ action }}
      </button>
      <button class="reset" type="button" @click="reset">重置</button>
    </div>
  </div>
</template>

<style scoped>
.timer {
  --paper: #f9f4ee;
  position: relative;
  isolation: isolate;
  padding-top: 33px;
  min-height: 382px;
  background: var(--paper);
  font-weight: bold;
  letter-spacing: .05em;
}
.timer.dark { --paper: #0b1921; }
.scene { position: absolute; inset: 0; z-index: -1; }
.state, .actions, button { display: flex; justify-content: center; align-items: center; }
.state { gap: 10px; font-size: 18px; }
.clock { width: min(275px, 80%); margin: 35px auto 45px; }
.clock svg { display: block; width: 100%; }
.actions { gap: 16px; }
button {
  position: relative;
  isolation: isolate;
  gap: 8px;
  width: 130px;
  min-height: 46px;
  font-size: 17px;
  letter-spacing: inherit;
}
button::before, .reset::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--ui-control-border);
  clip-path: polygon(
    4px 0, calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px,
    100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 100%,
    4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px), 0 4px, 4px 4px
  );
}
.reset::after { inset: 1px; background: var(--paper); }
.primary { color: var(--ui-canvas); }
.primary::before { background: var(--ui-text); }
@media (hover: hover) {
  button:hover::before { background: var(--ui-action); }
}
@media (max-width: 767px) {
  .timer { min-height: 329px; padding-top: 23px; border: var(--ui-line); }
  .scene {
    top: auto;
    height: 107px;
    --scene-height: 222.13%;
    --scene-day: 7.82%;
    --scene-night: 98.76%;
    mask-image: linear-gradient(transparent, black 27%);
  }
  .state, button { font-size: 16px; }
  .state img { width: 31px; height: 31px; }
  .clock { width: min(185px, 80%); margin-block: 24px 39px; }
  button { width: 107px; }
}
</style>
