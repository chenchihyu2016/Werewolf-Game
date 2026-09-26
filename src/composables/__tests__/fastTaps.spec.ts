import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

class FakeUtterance {
  text: string
  volume = 1
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(text: string) {
    this.text = text
  }
}

class FakeAudio {
  paused = true
  loop = false
  volume = 1
  currentTime = 0
  readyState = 4
  play() {
    this.paused = false
    return Promise.resolve()
  }
  pause() {
    this.paused = true
  }
}

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('按很快時法官語音不能消失', () => {
  let spoken: FakeUtterance[]

  beforeEach(() => {
    spoken = []
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
    vi.stubGlobal('window', {
      speechSynthesis: {
        cancel: () => {},
        getVoices: () => [],
        speak: (u: FakeUtterance) => spoken.push(u),
      },
    })
  })

  it('cancel 之後不在同一個 tick 呼叫 speak，WebKit 會吞掉那一句', async () => {
    const { useSpeech } = await import('../useSpeech')
    const { say, sayNow } = useSpeech()
    say('第一句')
    sayNow('第二句')
    expect(spoken.map((u) => u.text)).toEqual(['第一句'])
    vi.advanceTimersByTime(200)
    expect(spoken.map((u) => u.text)).toEqual(['第一句', '第二句'])
  })

  it('被 cancel 的那句晚到的 onerror 不能把正在念的那句當成念完', async () => {
    const { useSpeech } = await import('../useSpeech')
    const { say, sayNow } = useSpeech()
    say('第一句')
    sayNow('第二句')
    vi.advanceTimersByTime(200)
    spoken[0].onerror?.()
    say('第三句')
    vi.advanceTimersByTime(200)
    expect(spoken.map((u) => u.text)).toEqual(['第一句', '第二句'])
    spoken[1].onend?.()
    vi.advanceTimersByTime(200)
    expect(spoken.map((u) => u.text)).toEqual(['第一句', '第二句', '第三句'])
  })
})

describe('按很快時配樂不能消失', () => {
  it('天亮淡出還沒結束就又天黑，配樂要繼續播，不能被淡出的 timer 停掉', async () => {
    const audios: FakeAudio[] = []
    vi.stubGlobal(
      'Audio',
      class extends FakeAudio {
        constructor() {
          super()
          audios.push(this)
        }
      },
    )
    vi.stubGlobal('window', {})
    const { useHowl } = await import('../useHowl')
    const howl = useHowl()

    await howl.play(true, 'snowfall')
    howl.fadeOut(4000)
    vi.advanceTimersByTime(1000)
    await howl.play(true, 'snowfall')
    vi.advanceTimersByTime(5000)

    expect(audios).toHaveLength(1)
    expect(audios[0].paused).toBe(false)
  })
})

describe('天黑淡入配樂', () => {
  it('開始播放時音量從 0 漸增到設定的音量', async () => {
    class FakeParam {
      value = 1
      calls: [string, number, number][] = []
      cancelScheduledValues() {}
      setValueAtTime(v: number, t: number) {
        this.value = v
        this.calls.push(['set', v, t])
      }
      linearRampToValueAtTime(v: number, t: number) {
        this.calls.push(['ramp', v, t])
      }
    }
    const gains: { gain: FakeParam }[] = []
    class FakeCtx {
      currentTime = 10
      state = 'running'
      destination = {}
      createGain() {
        const g = { gain: new FakeParam(), connect() {} }
        gains.push(g)
        return g
      }
      createMediaElementSource() {
        return { connect() {} }
      }
      resume() {}
    }
    vi.stubGlobal('Audio', FakeAudio)
    vi.stubGlobal('window', { AudioContext: FakeCtx })
    const { useHowl } = await import('../useHowl')

    await useHowl().play(true, 'snowfall')

    expect(gains[0].gain.calls.slice(-2)).toEqual([
      ['set', 0, 10],
      ['ramp', 0.5, 14],
    ])
  })
})
