<script setup lang="ts">
import type { ProjectSummary } from '~~/shared/types/project'

defineProps<{ project: ProjectSummary, compact?: boolean }>()
</script>

<template>
  <div class="preview" aria-hidden="true">
    <img v-if="project.cover" class="cover" :src="project.cover" alt="" loading="lazy">
    <div v-else-if="project.preview?.kind === 'timer'" class="timer" :class="compact ? 'compact' : 'scene bridge'">
      <img :src="project.preview.image" alt="">
      <PixelText text="25:00" />
    </div>
    <div v-else-if="project.preview?.kind === 'portrait'" class="portrait" :style="{
      '--portrait-day': 'url(' + project.preview.light + ')',
      '--portrait-night': 'url(' + project.preview.dark + ')',
    }" />
    <div v-else class="scene mountains" />
  </div>
</template>

<style scoped>
.preview { overflow: hidden; }
.preview > * { display: block; width: 100%; height: 100%; }
.cover { object-fit: cover; }
.portrait { background: var(--portrait-day) center 49% / cover no-repeat; }
.dark .portrait { background-image: var(--portrait-night); }
.mountains {
  --scene-x: left;
  --scene-width: 157%;
  --scene-height: 236%;
  --scene-day: 7.1%;
  --scene-night: 93.9%;
}
.timer { position: relative; }
.timer img, .timer svg { display: block; }
.timer:not(.compact) > * { position: absolute; left: 50%; translate: -50% -50%; }
.timer:not(.compact) img { top: 25%; width: 9.6%; }
.timer:not(.compact) svg { top: 55%; width: 32%; }
.timer.compact { display: flex; align-items: center; justify-content: center; gap: 17px; }
.compact img { width: 75px; }
.compact svg { width: 143px; }
@media (max-width: 1023px) {
  .compact img { width: 54px; }
  .compact svg { width: 121px; }
}
</style>
