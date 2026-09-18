<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/game'

const game = useGameStore()
const emit = defineEmits<{ roster: [] }>()

const label = computed(() => {
  switch (game.phase) {
    case 'night':
      return `第 ${game.night} 夜`
    case 'day':
      return `第 ${game.night} 天`
    case 'deal':
      return '發牌中'
    case 'result':
      return '結算'
    default:
      return `第 ${game.round} 局`
  }
})
</script>

<template>
  <header class="bar">
    <span class="phase" :class="game.phase">
      <span class="dot" />
      {{ label }}
    </span>
    <span v-if="game.players.length" class="muted count">
      存活 {{ game.alivePlayers.length }} / {{ game.players.length }}
    </span>
    <span class="spacer" />
    <button
      class="icon"
      :class="{ on: game.options.voiceOn }"
      @click="game.setOption('voiceOn', !game.options.voiceOn)"
    >
      {{ game.options.voiceOn ? '語音開' : '靜音' }}
    </button>
    <button v-if="game.players.length" class="icon" @click="emit('roster')">名單</button>
  </header>
</template>

<style scoped>
.bar {
  position: sticky;
  top: env(safe-area-inset-top, 0px);
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  padding: 12px 0 10px;
  background: linear-gradient(var(--ground) 72%, rgba(10, 12, 22, 0));
}

.phase {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--serif);
  font-size: 17px;
  letter-spacing: 0.04em;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 0 12px var(--gold);
}

.phase.night .dot {
  background: #6e7bc4;
  box-shadow: 0 0 12px #6e7bc4;
}

.count {
  font-size: 13px;
}

.spacer {
  flex: 1;
}

.icon {
  padding: 7px 11px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
  line-height: 1.2;
}

.icon.on {
  border-color: var(--gold-dim);
  color: var(--gold);
}
</style>
