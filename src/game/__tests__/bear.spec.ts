import { describe, expect, it } from 'vitest'
import { bearGrowls } from '../bear'
import { kill, mk, opts } from './helpers'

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
