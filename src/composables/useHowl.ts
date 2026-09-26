import type { NightSound } from '../game/types'

const NIGHT_SOUND_FILES: Record<NightSound, string> = {
  howl: 'howl.mp3',
  piano: 'The quiet beauty of everyday life Piano Playlist.mp3',
  snowfall: 'øneheart x reidenshi - snowfall.mp3',
}
const LOOP_GAP_MS = 8000
// Replacing a file under the same name will not reach players until this name changes
const CACHE_NAME = 'night-sounds-v1'
const POS_KEY = 'werewolf-judge:night-sound-pos'

const urlOf = (sound: NightSound) =>
  `${import.meta.env.BASE_URL}audio/${encodeURIComponent(NIGHT_SOUND_FILES[sound])}`
const blobUrls: Partial<Record<NightSound, string>> = {}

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
let master: GainNode | null = null
let stopCurrent: (() => void) | null = null
let playing = false

let sampleEl: HTMLAudioElement | null = null
let sampleKey: NightSound | null = null
let sampleSrc = ''

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext }

function ensureCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext
      if (!Ctor) return null
      ctx = new Ctor()
      master = ctx.createGain()
      master.gain.value = 0.32
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') void ctx.resume()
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
    if (playing && sampleKey === sound) return
    stop()
    playing = true

    // iOS ignores preload without a user gesture, so probing readiness before playing only
    // bought a 2.5s stall before every first howl. Just try play() and let it reject.
    // Streams until the preload finishes, then switches to the cached copy on the next night
    const src = blobUrls[sound] ?? urlOf(sound)
    if (sampleSrc !== src) {
      sampleEl = new Audio(src)
      sampleSrc = src
      sampleKey = sound
    }
    const el = sampleEl!
    try {
      el.loop = true
      el.volume = 0.35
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

    const c = ensureCtx()
    if (!c || !master) {
      playing = false
      return
    }
    master.gain.value = 0.16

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
  }

  return { play, stop }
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
