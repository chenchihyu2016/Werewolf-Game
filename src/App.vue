<script setup lang="ts">
import { onMounted } from 'vue'
import { useGameStore } from './stores/game'
import { unlockSpeech } from './composables/useSpeech'

const game = useGameStore()

onMounted(() => {
  // 誤觸重整後回到當下那一步，而不是整局歸零
  game.restore()
  // iOS 需要在使用者手勢裡解開語音權限
  window.addEventListener('pointerdown', () => unlockSpeech(), { once: true })
})
</script>

<template>
  <RouterView />
</template>
