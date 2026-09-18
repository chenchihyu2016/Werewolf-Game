import { ref } from 'vue'

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
let unlocked = false

/** 挑一個中文語音；抓不到就交給瀏覽器預設。 */
function pickVoice(): SpeechSynthesisVoice | null {
  if (!supported) return null
  const voices = window.speechSynthesis.getVoices() ?? []
  for (const lang of ['zh-TW', 'zh-HK', 'zh-CN', 'zh']) {
    const hit = voices.find((v) => v.lang?.toLowerCase().startsWith(lang.toLowerCase()))
    if (hit) return hit
  }
  return null
}

/**
 * iOS Safari 只允許在使用者手勢裡啟動語音，所以第一次點擊時先送一段無聲的
 * utterance 把權限解開，之後才叫得動。
 */
export function unlockSpeech(): void {
  if (!supported || unlocked) return
  try {
    const u = new SpeechSynthesisUtterance(' ')
    u.volume = 0
    window.speechSynthesis.speak(u)
    unlocked = true
  } catch {
    /* 解鎖失敗就只靠字幕，不影響遊戲 */
  }
}

export function useSpeech() {
  /** 最近一次念出來的台詞，畫面上要同步顯示大字幕 —— 現場很吵，字幕才是主力。 */
  const lastLine = ref('')

  function speak(text: string, enabled = true) {
    lastLine.value = text
    if (!supported || !enabled || !text) return
    try {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'zh-TW'
      u.rate = 0.92
      u.pitch = 0.95
      const v = pickVoice()
      if (v) u.voice = v
      window.speechSynthesis.speak(u)
    } catch {
      /* 念不出來就只剩字幕 */
    }
  }

  function cancel() {
    if (!supported) return
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* noop */
    }
  }

  return { speak, cancel, lastLine, supported }
}
