import { describe, expect, it } from 'vitest'
import { isAllowedVoice } from '../useSpeech'
import { locale } from '../../i18n'

locale.value = 'zh-TW'

const voice = (name: string, lang: string) => ({ name, lang })

describe('isAllowedVoice', () => {
  it('保留 Chrome 的 Google 國語（臺灣）', () => {
    expect(isAllowedVoice(voice('Google 國語（臺灣）', 'zh-TW'))).toBe(true)
  })

  it('台灣的「台」與「臺」兩種寫法都要通過', () => {
    expect(isAllowedVoice(voice('Google 國語（台灣）', 'zh-TW'))).toBe(true)
  })

  it('保留 macOS 的 Meijia', () => {
    expect(isAllowedVoice(voice('Meijia', 'zh-TW'))).toBe(true)
    expect(isAllowedVoice(voice('美佳', 'zh-TW'))).toBe(true)
    expect(isAllowedVoice(voice('Meijia (Enhanced)', 'zh-TW'))).toBe(true)
  })

  it('底線寫法的語言碼也要通過', () => {
    expect(isAllowedVoice(voice('Meijia', 'zh_TW'))).toBe(true)
  })

  it('排除其他 zh-TW 語音', () => {
    expect(isAllowedVoice(voice('Siri Voice 1', 'zh-TW'))).toBe(false)
    expect(isAllowedVoice(voice('Tingting', 'zh-TW'))).toBe(false)
  })

  it('排除非台灣中文', () => {
    expect(isAllowedVoice(voice('Google 普通话（中国大陆）', 'zh-CN'))).toBe(false)
    expect(isAllowedVoice(voice('Meijia', 'zh-CN'))).toBe(false)
    expect(isAllowedVoice(voice('Samantha', 'en-US'))).toBe(false)
  })

  it('英文介面改挑英文語音', () => {
    expect(isAllowedVoice(voice('Samantha', 'en-US'), 'en')).toBe(true)
    expect(isAllowedVoice(voice('Google US English', 'en-US'), 'en')).toBe(true)
    expect(isAllowedVoice(voice('Meijia', 'zh-TW'), 'en')).toBe(false)
  })
})
