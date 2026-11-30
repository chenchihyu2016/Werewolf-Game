<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { isAllowedVoice, setVoiceVolume, useSpeech } from '../composables/useSpeech'
import { setMusicVolume, useHowl } from '../composables/useHowl'
import { locale, t } from '../i18n'

const { say, stopAll } = useSpeech()
const howl = useHowl()
const log = ref<string[]>([])
const t0 = Date.now()
const add = (line: string) => log.value.unshift(`${((Date.now() - t0) / 1000).toFixed(1)}s ${line}`)

setVoiceVolume(100)
setMusicVolume(50)

const synth = window.speechSynthesis
const speak = synth.speak.bind(synth)
synth.speak = (u: SpeechSynthesisUtterance) => {
  add(`speak("${u.text}") vol=${u.volume} voice=${u.voice?.name ?? t('dev.tts.defaultVoice')}`)
  u.addEventListener('start', () => add(`start "${u.text}"`))
  u.addEventListener('end', () => add(`end "${u.text}"`))
  u.addEventListener('error', (e) => add(`error "${u.text}" → ${e.error}`))
  speak(u)
}
onBeforeUnmount(() => {
  synth.speak = speak
  howl.stop()
  stopAll()
})

const later = (fn: () => void) => {
  add(t('dev.tts.inTwo'))
  setTimeout(() => {
    fn()
    setTimeout(
      () => add(t('dev.tts.state', { speaking: synth.speaking, pending: synth.pending })),
      1500,
    )
  }, 2000)
}

const scenarios: { label: string; run: () => void }[] = [
  { label: 'dev.tts.a', run: () => later(() => say('step.open.open')) },
  {
    label: 'dev.tts.b',
    run: () =>
      later(() => {
        say('step.open.open')
        void howl.play(true, 'piano')
      }),
  },
  {
    label: 'dev.tts.c',
    run: () =>
      later(() => {
        void howl.play(true, 'piano')
        say('step.open.open')
      }),
  },
  { label: 'dev.tts.d', run: () => later(() => say('step.open.wolf')) },
]

function unlockWith(label: string, text: string, rate: number, volume: number, native: boolean) {
  synth.cancel()
  add(t('dev.tts.unlock', { label }))
  const u = new SpeechSynthesisUtterance(text)
  u.rate = rate
  u.volume = volume
  if (native) {
    u.lang = locale.value
    const v = synth.getVoices().find((x) => isAllowedVoice(x))
    if (v) u.voice = v
  }
  synth.speak(u)
  later(() => say('step.open.wolf'))
}

const unlocks: { label: string; run: () => void }[] = [
  { label: 'dev.tts.v1', run: () => unlockWith('V1', '.', 10, 0.01, false) },
  { label: 'dev.tts.v2', run: () => unlockWith('V2', '.', 1, 0.01, false) },
  { label: 'dev.tts.v3', run: () => unlockWith('V3', '.', 1, 0.01, true) },
  { label: 'dev.tts.v4', run: () => unlockWith('V4', t('step.open.open'), 0.92, 1, true) },
]

function reset() {
  howl.stop()
  stopAll()
  add(t('dev.tts.stopped'))
}
</script>

<template>
  <main class="app-shell">
    <h1>{{ $t('dev.tts.title') }}</h1>
    <p class="muted">{{ $t('dev.tts.note') }}</p>
    <div class="list">
      <button v-for="s in unlocks" :key="s.label" class="btn" @click.stop="s.run()">
        {{ $t(s.label) }}
      </button>
    </div>
    <div class="list">
      <button v-for="s in scenarios" :key="s.label" class="btn" @click="s.run()">
        {{ $t(s.label) }}
      </button>
      <button class="btn ghost" @click="reset()">{{ $t('dev.tts.stopAll') }}</button>
    </div>
    <pre class="log">{{ log.join('\n') }}</pre>
  </main>
</template>

<style scoped>
.list {
  display: grid;
  gap: 8px;
  margin: 14px 0;
}

.log {
  white-space: pre-wrap;
  font-family: var(--mono);
  font-size: 12px;
  line-height: 1.6;
}
</style>
