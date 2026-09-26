<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useGameStore } from './stores/game'
import {
  refreshVoices,
  setPreferredVoice,
  setVoiceVolume,
  unlockSpeech,
} from './composables/useSpeech'
import { preloadNightSounds, setMusicVolume, unlockHowl } from './composables/useHowl'

const game = useGameStore()

watch(
  () => game.options.voiceName,
  (name) => setPreferredVoice(name),
  { immediate: true },
)
watch(
  () => game.options.voiceVolume,
  (v) => setVoiceVolume(v),
  { immediate: true },
)
watch(
  () => game.options.musicVolume,
  (v) => setMusicVolume(v),
  { immediate: true },
)

onMounted(() => {
  refreshVoices()
  game.restore()
  void preloadNightSounds()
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
