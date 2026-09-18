<script setup lang="ts">
import { ref, watch } from 'vue'
import { useGameStore } from '../stores/game'
import { useWakeLock } from '../composables/useWakeLock'
import TopBar from '../components/TopBar.vue'
import RosterSheet from '../components/RosterSheet.vue'
import SetupPhase from './phases/SetupPhase.vue'
import DealPhase from './phases/DealPhase.vue'
import NightPhase from './phases/NightPhase.vue'
import DayPhase from './phases/DayPhase.vue'
import ResultPhase from './phases/ResultPhase.vue'

const game = useGameStore()
const wakeLock = useWakeLock()
const showRoster = ref(false)

// 一局中間法官常常好幾分鐘沒碰螢幕，鎖屏會直接中斷語音
watch(
  () => game.phase,
  (p) => {
    if (p === 'setup') void wakeLock.release()
    else void wakeLock.request()
  },
  { immediate: true },
)
</script>

<template>
  <main class="app-shell">
    <TopBar @roster="showRoster = true" />

    <SetupPhase v-if="game.phase === 'setup'" />
    <DealPhase v-else-if="game.phase === 'deal'" />
    <NightPhase v-else-if="game.phase === 'night'" />
    <DayPhase v-else-if="game.phase === 'day'" />
    <ResultPhase v-else />

    <RosterSheet v-if="showRoster" @close="showRoster = false" />
  </main>
</template>
