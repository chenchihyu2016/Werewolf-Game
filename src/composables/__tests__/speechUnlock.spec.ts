import { describe, expect, it, vi } from 'vitest'

class FakeUtterance {
  text: string
  volume = 1
  rate = 1
  constructor(text: string) {
    this.text = text
  }
}

describe('unlockSpeech', () => {
  it('解鎖用的 utterance 不能是空白或 volume 0，否則 iOS 的原生佇列會卡死', async () => {
    const spoken: FakeUtterance[] = []
    let cancelled = false

    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
    vi.stubGlobal('window', {
      speechSynthesis: {
        cancel: () => (cancelled = true),
        getVoices: () => [],
        speak: (u: FakeUtterance) => spoken.push(u),
      },
    })

    const { unlockSpeech } = await import('../useSpeech')
    unlockSpeech()

    expect(spoken).toHaveLength(1)
    expect(spoken[0].text.trim()).not.toBe('')
    expect(spoken[0].volume).toBeGreaterThan(0)
    expect(cancelled).toBe(true)
  })
})
