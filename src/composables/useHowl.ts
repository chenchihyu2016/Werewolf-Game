import type { NightSound } from '../game/types'

const NIGHT_SOUND_FILES: Record<NightSound, string> = {
  howl: 'howl.mp3',
  piano: 'The quiet beauty of everyday life Piano Playlist.mp3',
  snowfall: 'øneheart x reidenshi - snowfall.mp3',
}
const LOOP_GAP_MS = 8000
const FADE_IN_MS = 4000
// Replacing a file under the same name will not reach players until this name changes
const CACHE_NAME = 'night-sounds-v1'
const POS_KEY = 'werewolf-judge:night-sound-pos'

const urlOf = (sound: NightSound) =>
  `${import.meta.env.BASE_URL}audio/${encodeURIComponent(NIGHT_SOUND_FILES[sound])}`
const blobUrls: Partial<Record<NightSound, string>> = {}

// iOS WebKit gives <audio> an exclusive session, so the judge's speechSynthesis and the night
// sound interrupt each other. 'ambient' mixes them, at the cost of obeying the silent switch.
// Needs iOS 16.4+; older iOS keeps the old behavior.
try {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
  if (session) session.type = 'ambient'
} catch {}

let positions: Partial<Record<NightSound, number>> = {}
try {
  positions = JSON.parse(localStorage.getItem(POS_KEY) ?? '{}')
} catch {}

function savePosition(sound: NightSound, time: number) {
  positions = { ...positions, [sound]: time }
  try {
    localStorage.setItem(POS_KEY, JSON.stringify(positions))
  } catch {}
}

let ctx: AudioContext | null = null
let out: GainNode | null = null
let master: GainNode | null = null
let musicVolume = 50
let fadeTimer: ReturnType<typeof setTimeout> | null = null
let stopCurrent: (() => void) | null = null
let playing = false

let sampleEl: HTMLAudioElement | null = null
let sampleKey: NightSound | null = null
let sampleSrc = ''
let sampleRouted = false

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext }

function ensureCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext
      if (!Ctor) return null
      ctx = new Ctor()
      out = ctx.createGain()
      out.gain.value = musicVolume / 100
      out.connect(ctx.destination)
      master = ctx.createGain()
      master.gain.value = 0.16
      master.connect(out)
    }
    // iOS also reports a non-standard 'interrupted' state after other audio takes over
    if (ctx.state !== 'running') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function synthHowl(c: AudioContext, out: GainNode): () => void {
  const t = c.currentTime
  const dur = 3.4

  const body = c.createGain()
  body.gain.setValueAtTime(0.0001, t)
  body.gain.exponentialRampToValueAtTime(0.9, t + 0.5)
  body.gain.setValueAtTime(0.9, t + dur - 1.5)
  body.gain.exponentialRampToValueAtTime(0.0001, t + dur)

  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 3.5
  bp.frequency.setValueAtTime(480, t)
  bp.frequency.exponentialRampToValueAtTime(1150, t + 1.1)
  bp.frequency.exponentialRampToValueAtTime(560, t + dur)

  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2400

  body.connect(bp)
  bp.connect(lp)
  lp.connect(out)

  const lfo = c.createOscillator()
  lfo.frequency.setValueAtTime(4.6, t)
  lfo.frequency.linearRampToValueAtTime(6.2, t + dur)
  const lfoGain = c.createGain()
  lfoGain.gain.setValueAtTime(0, t)
  lfoGain.gain.linearRampToValueAtTime(26, t + 1.2)
  lfo.connect(lfoGain)

  const specs: { type: OscillatorType; detune: number; gain: number }[] = [
    { type: 'sawtooth', detune: 0, gain: 0.34 },
    { type: 'sine', detune: -6, gain: 0.4 },
    { type: 'triangle', detune: 9, gain: 0.18 },
  ]

  const nodes: OscillatorNode[] = []
  specs.forEach((spec) => {
    const osc = c.createOscillator()
    osc.type = spec.type
    osc.detune.value = spec.detune
    osc.frequency.setValueAtTime(230, t)
    osc.frequency.exponentialRampToValueAtTime(610, t + 1.1)
    osc.frequency.setValueAtTime(610, t + dur - 1.5)
    osc.frequency.exponentialRampToValueAtTime(280, t + dur - 0.05)
    lfoGain.connect(osc.detune)

    const g = c.createGain()
    g.gain.value = spec.gain
    osc.connect(g)
    g.connect(body)
    osc.start(t)
    osc.stop(t + dur)
    nodes.push(osc)
  })

  lfo.start(t)
  lfo.stop(t + dur)
  nodes.push(lfo)

  return () => {
    nodes.forEach((n) => {
      try {
        n.stop()
      } catch {}
    })
    try {
      body.disconnect()
    } catch {}
  }
}

export function useHowl() {
  async function play(enabled: boolean, sound: NightSound) {
    if (!enabled) {
      stop()
      return
    }
    if (playing && sampleKey === sound) {
      // dusk came before the dawn fade finished: keep playing, or the fade stops this night's music.
      // Ramp up from wherever the fade-out got to instead of jumping back to full volume.
      if (fadeTimer) {
        clearTimeout(fadeTimer)
        fadeTimer = null
        if (ctx && out) {
          const t = ctx.currentTime
          out.gain.cancelScheduledValues(t)
          out.gain.setValueAtTime(out.gain.value, t)
          out.gain.linearRampToValueAtTime(musicVolume / 100, t + FADE_IN_MS / 1000)
        }
      }
      return
    }
    stop()
    playing = true

    // iOS ignores preload without a user gesture, so probing readiness before playing only
    // bought a 2.5s stall before every first howl. Just try play() and let it reject.
    // Streams until the preload finishes, then switches to the cached copy on the next night
    const src = blobUrls[sound] ?? urlOf(sound)
    // routed audio is silent while the context is suspended, so resume it on every night
    const c = ensureCtx()
    // ponytail: an unrouted <audio> (no Web Audio) starts at full volume without fading in
    if (c && out) {
      out.gain.cancelScheduledValues(c.currentTime)
      out.gain.setValueAtTime(0, c.currentTime)
      out.gain.linearRampToValueAtTime(musicVolume / 100, c.currentTime + FADE_IN_MS / 1000)
    }
    if (sampleSrc !== src) {
      sampleEl = new Audio(src)
      sampleSrc = src
      sampleKey = sound
      sampleRouted = false
      // iOS ignores HTMLMediaElement.volume, so volume and fade go through a GainNode
      if (c && out) {
        try {
          c.createMediaElementSource(sampleEl).connect(out)
          sampleRouted = true
        } catch {}
      }
    }
    const el = sampleEl!
    try {
      el.loop = true
      el.volume = sampleRouted ? 1 : musicVolume / 100
      // iOS Safari ignores currentTime set before metadata loads, so wait for it
      const seek = () => (el.currentTime = positions[sound] ?? 0)
      if (el.readyState >= 1) seek()
      else el.addEventListener('loadedmetadata', seek, { once: true })
      await el.play()
      stopCurrent = () => {
        try {
          savePosition(sound, el.currentTime)
          el.pause()
        } catch {}
      }
      return
    } catch {}

    if (!c || !master) {
      playing = false
      return
    }

    let lastStop = synthHowl(c, master)
    const timer = setInterval(() => {
      if (!ctx || !master) return
      lastStop()
      lastStop = synthHowl(ctx, master)
    }, LOOP_GAP_MS)

    stopCurrent = () => {
      clearInterval(timer)
      lastStop()
    }
  }

  function stop() {
    playing = false
    stopCurrent?.()
    stopCurrent = null
    try {
      sampleEl?.pause()
    } catch {}
    // restore the level only after pausing, or the tail of a fade blips back to full volume
    if (fadeTimer) clearTimeout(fadeTimer)
    fadeTimer = null
    setMusicVolume(musicVolume)
  }

  // ponytail: an unrouted <audio> (no Web Audio) just cuts off after ms instead of fading
  function fadeOut(ms: number) {
    if (!playing || fadeTimer) return
    if (ctx && out) {
      const t = ctx.currentTime
      out.gain.cancelScheduledValues(t)
      out.gain.setValueAtTime(out.gain.value, t)
      out.gain.linearRampToValueAtTime(0, t + ms / 1000)
    }
    fadeTimer = setTimeout(stop, ms)
  }

  return { play, stop, fadeOut }
}

export function setMusicVolume(v: number): void {
  musicVolume = v
  if (fadeTimer) return
  if (ctx && out) {
    out.gain.cancelScheduledValues(ctx.currentTime)
    out.gain.setValueAtTime(v / 100, ctx.currentTime)
  }
  if (sampleEl && !sampleRouted) sampleEl.volume = v / 100
}

export function unlockHowl(): void {
  ensureCtx()
}

export async function preloadNightSounds(): Promise<void> {
  if (!('caches' in window)) return
  try {
    const keys = await caches.keys()
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    const cache = await caches.open(CACHE_NAME)
    await Promise.all(
      (Object.keys(NIGHT_SOUND_FILES) as NightSound[]).map(async (sound) => {
        try {
          const url = urlOf(sound)
          let res = await cache.match(url)
          if (!res) {
            res = await fetch(url)
            if (!res.ok) return
            await cache.put(url, res.clone())
          }
          blobUrls[sound] = URL.createObjectURL(await res.blob())
        } catch {}
      }),
    )
  } catch {}
}
