<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { setVoiceVolume, useSpeech } from '../composables/useSpeech'
import { setMusicVolume, useHowl } from '../composables/useHowl'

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
  add(`speak("${u.text}") vol=${u.volume} voice=${u.voice?.name ?? '預設'}`)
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
  add('2 秒後執行…')
  setTimeout(() => {
    fn()
    setTimeout(() => add(`狀態 speaking=${synth.speaking} pending=${synth.pending}`), 1500)
  }, 2000)
}

const scenarios: { label: string; run: () => void }[] = [
  { label: 'A. 只唸一句，不播配樂', run: () => later(() => say('天黑請閉眼。')) },
  {
    label: 'B. 先唸再播配樂（多人模式順序）',
    run: () =>
      later(() => {
        say('天黑請閉眼。')
        void howl.play(true, 'piano')
      }),
  },
  {
    label: 'C. 先播配樂再唸（單機模式順序）',
    run: () =>
      later(() => {
        void howl.play(true, 'piano')
        say('天黑請閉眼。')
      }),
  },
  { label: 'D. 配樂播放中再唸一句', run: () => later(() => say('狼人請睜眼。')) },
]

function unlockWith(label: string, text: string, rate: number, volume: number, zh: boolean) {
  synth.cancel()
  add(`解鎖方式 ${label}`)
  const u = new SpeechSynthesisUtterance(text)
  u.rate = rate
  u.volume = volume
  if (zh) {
    u.lang = 'zh-TW'
    const v = synth.getVoices().find((x) => /meijia|美佳/i.test(x.name))
    if (v) u.voice = v
  }
  synth.speak(u)
  later(() => say('狼人請睜眼。'))
}

const unlocks: { label: string; run: () => void }[] = [
  { label: 'V1. 目前的解鎖（rate 10）', run: () => unlockWith('V1', '.', 10, 0.01, false) },
  { label: 'V2. rate 1、音量 0.01', run: () => unlockWith('V2', '.', 1, 0.01, false) },
  { label: 'V3. rate 1、音量 0.01、中文語音', run: () => unlockWith('V3', '.', 1, 0.01, true) },
  { label: 'V4. 點擊當下直接唸一句', run: () => unlockWith('V4', '天黑請閉眼。', 0.92, 1, true) },
]

function reset() {
  howl.stop()
  stopAll()
  add('已停止全部')
}
</script>

<template>
  <main class="app-shell">
    <h1>TTS 診斷</h1>
    <p class="muted">
      V1–V4：每次都先重新整理頁面，再只按其中一個。它會在點擊當下解鎖，2 秒後唸「狼人請睜眼」。
    </p>
    <div class="list">
      <button v-for="s in unlocks" :key="s.label" class="btn" @click.stop="s.run()">
        {{ s.label }}
      </button>
    </div>
    <div class="list">
      <button v-for="s in scenarios" :key="s.label" class="btn" @click="s.run()">
        {{ s.label }}
      </button>
      <button class="btn ghost" @click="reset()">停止全部</button>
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
