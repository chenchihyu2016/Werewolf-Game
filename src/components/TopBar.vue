<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/game'
import { useHowl } from '../composables/useHowl'
import { useSpeech } from '../composables/useSpeech'
import { t } from '../i18n'

const game = useGameStore()
const howl = useHowl()
const { stopAll } = useSpeech()
const emit = defineEmits<{ roster: [] }>()

const confirmRestart = ref(false)
const volumeOpen = ref(false)

const label = computed(() => {
  switch (game.phase) {
    case 'night':
      return t('nightLabel', { n: game.night })
    case 'day':
      return t('dayLabel', { n: game.night })
    case 'deal':
      return t('top.dealing')
    case 'result':
      return t('top.result')
    default:
      return t('top.round', { n: game.round })
  }
})

const inGame = computed(() => game.phase !== 'setup')

function setMusic(v: number) {
  game.setOption('musicVolume', v)
  if (v === 0) howl.stop()
  else if (game.phase === 'night') void howl.play(true, game.options.nightSound)
}

function doRestart() {
  stopAll()
  howl.stop()
  game.backToSetup(false)
  confirmRestart.value = false
}
</script>

<template>
  <header class="bar">
    <span class="phase" :class="game.phase">
      <span class="dot" />
      {{ label }}
    </span>
    <span v-if="game.players.length" class="count">
      {{ game.alivePlayers.length }}/{{ game.players.length }}
    </span>
    <span class="spacer" />
    <button
      class="icon"
      :class="{ on: game.options.voiceVolume > 0 || game.options.musicVolume > 0 }"
      @click="volumeOpen = true"
    >
      {{ $t('top.volume') }}
    </button>
    <button v-if="game.players.length" class="icon" @click="emit('roster')">
      {{ $t('top.roster') }}
    </button>
    <button v-if="inGame" class="icon warn" @click="confirmRestart = true">
      {{ $t('top.restart') }}
    </button>
  </header>

  <div v-if="volumeOpen" class="scrim" @click.self="volumeOpen = false">
    <div class="sheet">
      <h2>{{ $t('top.volume') }}</h2>
      <label class="vol">
        <span>{{ $t('top.voice') }}</span>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          :value="game.options.voiceVolume"
          @input="game.setOption('voiceVolume', +($event.target as HTMLInputElement).value)"
        />
        <span class="num">{{ game.options.voiceVolume }}</span>
      </label>
      <label class="vol">
        <span>{{ $t('top.music') }}</span>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          :value="game.options.musicVolume"
          @input="setMusic(+($event.target as HTMLInputElement).value)"
        />
        <span class="num">{{ game.options.musicVolume }}</span>
      </label>
      <button class="btn" @click="volumeOpen = false">{{ $t('common.done') }}</button>
    </div>
  </div>

  <div v-if="confirmRestart" class="scrim" @click.self="confirmRestart = false">
    <div class="sheet">
      <h2>{{ $t('top.endTitle') }}</h2>
      <p class="muted">{{ $t('top.endNote') }}</p>
      <div class="btn-row">
        <button class="btn ghost" @click="confirmRestart = false">{{ $t('top.endCancel') }}</button>
        <button class="btn danger" @click="doRestart">{{ $t('top.endConfirm') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bar {
  position: sticky;
  top: env(safe-area-inset-top, 0px);
  z-index: 40;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
  padding: 12px 0 10px;
  background: linear-gradient(var(--ground) 78%, rgba(10, 12, 22, 0));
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
  color: var(--faint);
  font-family: var(--mono);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.spacer {
  flex: 1;
}

.icon {
  padding: 7px 9px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--muted);
  font-size: 12.5px;
  line-height: 1.2;
  white-space: nowrap;
}

.icon.on {
  border-color: var(--gold-dim);
  color: var(--gold);
}

.icon.warn {
  border-color: #5a2a30;
  color: var(--blood);
}

.scrim {
  position: fixed;
  inset: 0;
  z-index: 95;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(5, 6, 12, 0.78);
}

.sheet {
  width: 100%;
  max-width: 600px;
  padding: 22px 18px;
  padding-bottom: calc(22px + env(safe-area-inset-bottom, 0px));
  border: 1px solid var(--line);
  border-bottom: 0;
  border-radius: 18px 18px 0 0;
  background: var(--surface);
}

.sheet h2 {
  margin-bottom: 10px;
  font-size: 21px;
}

.sheet .muted {
  margin: 0 0 18px;
}

.num {
  font-family: var(--mono);
  font-variant-numeric: tabular-nums;
}

.vol {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.vol input {
  flex: 1;
  min-width: 0;
  accent-color: var(--gold);
}

.vol .num {
  width: 3ch;
  text-align: right;
}
</style>
