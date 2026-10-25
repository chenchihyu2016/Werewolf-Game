import { describe, expect, it } from 'vitest'
import { canDetonate, seerSeesWolf, wolfKillers } from '../roles'
import { kill, mk } from './helpers'

describe('隱狼', () => {
  it('還有其他狼人存活時，查驗顯示為好人', () => {
    const ps = mk(['wolf', 'hiddenWolf', 'seer', 'villager'])
    expect(seerSeesWolf(ps, ps[1])).toBe(false)
    expect(seerSeesWolf(ps, ps[0])).toBe(true)
  })

  it('其他狼人全部出局後，查驗恢復顯示為狼人', () => {
    const ps = kill(mk(['wolf', 'hiddenWolf', 'seer', 'villager']), 1)
    expect(seerSeesWolf(ps, ps[1])).toBe(true)
  })

  it('平常不參與刀人，其他狼人全部出局後才繼承刀人', () => {
    const ps = mk(['wolf', 'whiteWolfKing', 'hiddenWolf', 'seer'])
    expect(wolfKillers(ps).map((p) => p.id)).toEqual([1, 2])
    kill(ps, 1, 2)
    expect(wolfKillers(ps).map((p) => p.id)).toEqual([3])
  })

  it('不能自爆', () => {
    const ps = mk(['wolf', 'hiddenWolf', 'whiteWolfKing'])
    expect(ps.map(canDetonate)).toEqual([true, false, true])
  })
})
