import { describe, expect, it } from 'vitest'
import zh from '../zh-TW.js'
import en from '../en.js'
import { translate } from '..'

const shape = (x: unknown): unknown =>
  Array.isArray(x)
    ? x.map(shape)
    : x && typeof x === 'object'
      ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)]))
      : typeof x

describe('locales', () => {
  it('中英文的 key 與結構完全一致', () => {
    expect(shape(en)).toEqual(shape(zh))
  })

  it('參數、清單與巢狀訊息會依語言組字', () => {
    const msg = {
      k: 'log.alsoOut',
      p: { names: [{ k: 'seatName', p: { seat: 1, name: 'A' } }, 'B'] },
    }
    expect(translate('zh-TW', msg)).toBe('1號玩家 - A、B 也出局了。')
    expect(translate('en', msg)).toBe('Player 1 - A, B also died.')
    expect(translate('en', ['log.vote', ''])).toBe('Voting starts now.')
  })

  it('不是 key 的舊字串原樣顯示', () => {
    expect(translate('en', '天黑請閉眼。')).toBe('天黑請閉眼。')
  })
})
