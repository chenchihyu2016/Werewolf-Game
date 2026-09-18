const HOWL_URL = `${import.meta.env.BASE_URL}audio/howl.mp3`
const LOOP_GAP_MS = 8000

let ctx: AudioContext | null = null
let master: GainNode | null = null
let stopCurrent: (() => void) | null = null
let playing = false

let sampleEl: HTMLAudioElement | null = null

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
  async function play(enabled = true, loop = false) {
    if (!enabled) {
      stop()
      return
    }
    if (playing && loop) return
    stop()
    playing = true

    // iOS ignores preload without a user gesture, so probing readiness before playing only
    // bought a 2.5s stall before every first howl. Just try play() and let it reject.
    const el = (sampleEl ??= new Audio(HOWL_URL))
    try {
      el.loop = loop
      el.currentTime = 0
      el.volume = loop ? 0.35 : 0.6
      await el.play()
      stopCurrent = () => {
        try {
          el.pause()
          el.loop = false
          el.currentTime = 0
        } catch {}
      }
      if (!loop) el.onended = () => (playing = false)
      return
    } catch {}

    const c = ensureCtx()
    if (!c || !master) {
      playing = false
      return
    }
    master.gain.value = loop ? 0.16 : 0.32

    let lastStop = synthHowl(c, master)
    let timer: ReturnType<typeof setInterval> | null = null
    if (loop) {
      timer = setInterval(() => {
        if (!ctx || !master) return
        lastStop()
        lastStop = synthHowl(ctx, master)
      }, LOOP_GAP_MS)
    }

    stopCurrent = () => {
      if (timer) clearInterval(timer)
      lastStop()
    }
  }

  function stop() {
    playing = false
    stopCurrent?.()
    stopCurrent = null
    if (sampleEl) {
      try {
        sampleEl.pause()
        sampleEl.loop = false
        sampleEl.currentTime = 0
      } catch {}
    }
  }

  return { play, stop }
}

export function unlockHowl(): void {
  ensureCtx()
}
