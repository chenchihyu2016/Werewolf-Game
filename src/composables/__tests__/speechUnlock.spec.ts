import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

class FakeUtterance {
  text: string
  volume = 1
  rate = 1
  onstart: (() => void) | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(text: string) {
    this.text = text
  }
}

let spoken: FakeUtterance[]
let cancels: number

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  spoken = []
  cancels = 0
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  vi.stubGlobal('window', {
    speechSynthesis: {
      cancel: () => cancels++,
      getVoices: () => [],
      speak: (u: FakeUtterance) => spoken.push(u),
    },
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('unlockSpeech', () => {
  it('解鎖用的 utterance 不能是空白或 volume 0，否則 iOS 的原生佇列會卡死', async () => {
    const { unlockSpeech } = await import('../useSpeech')
    unlockSpeech()
    expect(spoken).toHaveLength(1)
    expect(spoken[0].text.trim()).not.toBe('')
    expect(spoken[0].volume).toBeGreaterThan(0)
  })

  it('解鎖時不取消其他語音；解鎖語音 3 秒內沒開始才清掉佇列', async () => {
    const { unlockSpeech } = await import('../useSpeech')
    unlockSpeech()
    expect(cancels).toBe(0)
    vi.advanceTimersByTime(3000)
    expect(cancels).toBe(1)
  })

  it('解鎖語音有開始時不清掉佇列', async () => {
    const { unlockSpeech } = await import('../useSpeech')
    unlockSpeech()
    spoken[0].onstart?.()
    vi.advanceTimersByTime(3000)
    expect(cancels).toBe(0)
  })
})

describe('say', () => {
  it('一句話卡住沒開始時清掉佇列，下一句照常送出', async () => {
    const { useSpeech } = await import('../useSpeech')
    const { say } = useSpeech()
    say('天黑請閉眼。')
    say('狼人請睜眼。')
    expect(spoken.map((u) => u.text)).toEqual(['天黑請閉眼。'])
    vi.advanceTimersByTime(4500)
    expect(cancels).toBe(1)
    expect(spoken.map((u) => u.text)).toEqual(['天黑請閉眼。', '狼人請睜眼。'])
  })

  it('有開始的長句不會被當成卡住', async () => {
    const { useSpeech } = await import('../useSpeech')
    const { say } = useSpeech()
    say('天黑請閉眼。')
    spoken[0].onstart?.()
    vi.advanceTimersByTime(10_000)
    expect(cancels).toBe(0)
  })
})
