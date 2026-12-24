<script setup lang="ts">
defineProps<{ cover?: string, index: number }>()
const crops = ['bridge bamboo', 'bridge stream', 'mountains']
</script>

<template>
  <img v-if="cover" :src="cover" alt="" loading="lazy">
  <span v-else class="scene" :class="crops[index % crops.length]" aria-hidden="true" />
</template>

<style scoped>
img { object-fit: cover; }
.bamboo {
  --scene-x: left; --scene-width: 258%; --scene-height: 415%;
  --scene-day: 21.6%; --scene-night: 87.4%;
}
.stream {
  --scene-width: 264.8%; --scene-height: 426.7%;
  --scene-day: 28.9%; --scene-night: 94.2%;
}
.mountains {
  --scene-x: 59.3%; --scene-width: 313.5%; --scene-height: 505%;
  --scene-day: 19.6%; --scene-night: 81.9%;
}
</style>
