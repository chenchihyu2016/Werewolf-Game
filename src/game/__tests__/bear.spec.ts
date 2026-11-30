import { describe, expect, it } from 'vitest'
import { dawnLine, dawnScript } from '../lines'
import { bearGrowls } from '../bear'
import { kill, mk, opts } from './helpers'
import { translate } from '../../i18n'

describe('bearGrowls', () => {
  it('鄰座有狼時咆哮', () => {
    const ps = mk(['villager', 'bear', 'wolf', 'villager', 'seer'])
    expect(bearGrowls(ps, 2, opts())).toBe(true)
  })

  it('兩側都不是狼時不咆哮', () => {
    const ps = mk(['villager', 'bear', 'seer', 'wolf', 'villager'])
    expect(bearGrowls(ps, 2, opts())).toBe(false)
  })

  it('鄰座出局後改看下一個存活的人', () => {
    const ps = kill(mk(['villager', 'bear', 'seer', 'wolf', 'villager']), 3)
    expect(bearGrowls(ps, 2, opts())).toBe(true)
  })

  it('座位是環狀的，第一位與最後一位互為鄰座', () => {
    const ps = mk(['bear', 'villager', 'seer', 'villager', 'wolf'])
    expect(bearGrowls(ps, 1, opts())).toBe(true)
  })

  it('熊人已出局時不再提供資訊', () => {
    const ps = kill(mk(['villager', 'bear', 'wolf']), 2)
    expect(bearGrowls(ps, 2, opts())).toBe(false)
  })

  it('隱狼預設不觸發咆哮', () => {
    const ps = mk(['villager', 'bear', 'hiddenWolf', 'villager'])
    expect(bearGrowls(ps, 2, opts())).toBe(false)
    expect(bearGrowls(ps, 2, opts({ hiddenWolfTriggersBear: true }))).toBe(true)
  })
})

describe('dawnScript', () => {
  it('有熊人時，天亮台詞要念出有沒有咆哮', () => {
    expect(translate('zh-TW', dawnScript([], true))).toBe(
      '天亮了，所有人請睜眼。昨晚是平安夜，沒有人死亡。熊人咆哮了。',
    )
    expect(translate('zh-TW', dawnScript(['P1'], false))).toBe(
      '天亮了，所有人請睜眼。昨晚死亡的是：P1。熊人沒有咆哮。',
    )
    expect(translate('zh-TW', dawnScript(['P1']))).toBe('天亮了，所有人請睜眼。昨晚死亡的是：P1。')
  })
})

describe('dawnLine', () => {
  it('天亮前先請最後一個夜晚角色閉眼', () => {
    expect(translate('zh-TW', dawnLine(['open', 'wolf', 'seer', 'dawn'], []))).toBe(
      '預言家請閉眼。天亮了，所有人請睜眼。昨晚是平安夜，沒有人死亡。',
    )
    expect(translate('en', dawnLine(['open', 'wolf', 'seer', 'dawn'], []))).toBe(
      'Seer, close your eyes. Day breaks. Everyone, open your eyes. Last night was peaceful. Nobody died.',
    )
  })
})
