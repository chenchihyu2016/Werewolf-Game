import { ref, shallowRef, watch } from 'vue'
import type { Msg } from '../game/types'
import { locale, t, type Locale } from '../i18n'

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

const queue: string[] = []
let speaking = false
let current: SpeechSynthesisUtterance | null = null
let cancelledAt = 0
let watchdog: ReturnType<typeof setTimeout> | null = null

const lastLine = shallowRef<Msg>('')

export const voices = ref<SpeechSynthesisVoice[]>([])

let preferredVoiceName: string | null = null
let voiceVolume = 100

export function setVoiceVolume(v: number): void {
  voiceVolume = v
}

export function setPreferredVoice(name: string | null): void {
  preferredVoiceName = name
}

const langOf = (v: Pick<SpeechSynthesisVoice, 'lang'>) =>
  (v.lang ?? '').toLowerCase().replace('_', '-')
const speaksLocale = (v: Pick<SpeechSynthesisVoice, 'lang'>, lang: Locale) =>
  langOf(v).startsWith(lang === 'en' ? 'en' : 'zh')

export function isAllowedVoice(
  v: Pick<SpeechSynthesisVoice, 'lang' | 'name'>,
  lang: Locale = locale.value,
): boolean {
  const name = v.name ?? ''
  if (lang === 'en') return langOf(v).startsWith('en') && /google|samantha|daniel/i.test(name)
  if (!langOf(v).startsWith('zh-tw')) return false
  return /google/i.test(name) || /meijia|美佳/i.test(name)
}

export function refreshVoices(): void {
  if (!supported) return
  try {
    voices.value = (window.speechSynthesis.getVoices() ?? []).filter((v) => isAllowedVoice(v))
  } catch {
    voices.value = []
  }
}

watch(locale, refreshVoices)

function pickVoice(): SpeechSynthesisVoice | null {
  if (!supported) return null
  const all = window.speechSynthesis.getVoices() ?? []
  if (preferredVoiceName) {
    const chosen = all.find((v) => v.name === preferredVoiceName)
    if (chosen && speaksLocale(chosen, locale.value)) return chosen
  }

  const allowed = all.filter((v) => isAllowedVoice(v))
  const pool = allowed.length > 0 ? allowed : all.filter((v) => speaksLocale(v, locale.value))
  if (pool.length === 0) return null

  const score = (v: SpeechSynthesisVoice) => {
    let s = 0
    if ((v.lang ?? '').toLowerCase().startsWith('zh-tw')) s += 100
    if (/enhanced|premium|進階|優質/i.test(v.name)) s += 50
    if (/meijia|美佳/i.test(v.name)) s += 20
    return s
  }

  return [...pool].sort((a, b) => score(b) - score(a))[0] ?? null
}

function finish() {
  if (watchdog) clearTimeout(watchdog)
  watchdog = null
  speaking = false
  setTimeout(pump, 120)
}

function pump() {
  if (!supported || speaking) return
  // WebKit sometimes drops a speak() issued right after cancel(), so the line silently vanishes
  const wait = cancelledAt + 150 - Date.now()
  if (wait > 0) {
    setTimeout(pump, wait)
    return
  }
  const text = queue.shift()
  if (text === undefined) return
  speaking = true

  try {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = locale.value
    u.rate = 0.92
    u.pitch = 0.95
    u.volume = voiceVolume / 100
    const v = pickVoice()
    if (v) u.voice = v
    // a cancelled utterance still fires onend/onerror later; letting it call finish() would
    // clear the state of whichever line is speaking now
    u.onend = u.onerror = () => {
      if (current === u) finish()
    }
    let started = false
    u.onstart = () => (started = true)
    current = u

    watchdog = setTimeout(
      () => {
        if (!started) {
          current = null
          cancelledAt = Date.now()
          window.speechSynthesis.cancel()
        }
        finish()
      },
      2000 + text.length * 320,
    )
    window.speechSynthesis.speak(u)
  } catch {
    finish()
  }
}

let voicesHooked = false

export function unlockSpeech(): void {
  if (!supported) return
  try {
    // iOS Safari never fires onend for a whitespace-only or volume-0 utterance, and the
    // unfinished utterance wedges the native queue — every later speak() goes silent.
    // A real character at barely-audible volume and high rate unlocks without being heard.
    const u = new SpeechSynthesisUtterance('.')
    u.volume = 0.01
    u.rate = 10
    let started = false
    u.onstart = () => (started = true)
    window.speechSynthesis.speak(u)
    setTimeout(() => {
      if (started) return
      cancelledAt = Date.now()
      window.speechSynthesis.cancel()
    }, 3000)
    refreshVoices()
    if (!voicesHooked) {
      voicesHooked = true
      window.speechSynthesis.onvoiceschanged = () => refreshVoices()
    }
  } catch {}
}

export function useSpeech() {
  function say(line: Msg, enabled = true) {
    const text = t(line)
    if (!text) return
    lastLine.value = line
    if (!supported || !enabled) return
    queue.push(text.replaceAll('號玩家 - ', '號玩家，').replaceAll(' - ', ', '))
    pump()
  }

  function sayNow(line: Msg, enabled = true) {
    stopAll()
    say(line, enabled)
  }

  function stopAll() {
    queue.length = 0
    if (watchdog) clearTimeout(watchdog)
    watchdog = null
    speaking = false
    current = null
    cancelledAt = Date.now()
    try {
      window.speechSynthesis.cancel()
    } catch {}
  }

  function replay(enabled = true) {
    const line = lastLine.value
    stopAll()
    say(line, enabled)
  }

  return { say, sayNow, replay, stopAll, lastLine, supported }
}
