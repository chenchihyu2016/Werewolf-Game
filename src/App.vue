<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useGameStore } from './stores/game'
import { refreshVoices, setPreferredVoice, unlockSpeech } from './composables/useSpeech'
import { unlockHowl } from './composables/useHowl'

const game = useGameStore()

watch(
  () => game.options.voiceName,
  (name) => setPreferredVoice(name),
  { immediate: true },
)

onMounted(() => {
  refreshVoices()
  game.restore()
  window.addEventListener(
    'pointerdown',
    () => {
      unlockSpeech()
      unlockHowl()
    },
    { once: true },
  )
})
</script>

<template>
  <RouterView />
</template>
