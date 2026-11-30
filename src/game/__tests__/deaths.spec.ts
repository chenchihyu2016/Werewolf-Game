import { describe, expect, it } from 'vitest'
import { applyDeaths, type DeathContext } from '../deaths'
import { mk, opts } from './helpers'
import type { GameOptions } from '../types'

const ctx = (over: Partial<DeathContext> = {}, o: GameOptions = opts()): DeathContext => ({
  opts: o,
  dayLabel: { k: 'nightLabel', p: { n: 1 } },
  lovers: null,
  charmed: null,
  wolfBeautyId: null,
  ...over,
})

describe('applyDeaths', () => {
  it('標記死亡並記錄死因與時間', () => {
    const ps = mk(['wolf', 'seer', 'villager'])
    applyDeaths(ps, [{ id: 2, cause: 'wolf' }], ctx())
    expect(ps[1].alive).toBe(false)
    expect(ps[1].cause).toBe('wolf')
    expect(ps[1].deadOn).toEqual({ k: 'nightLabel', p: { n: 1 } })
  })

  it('獵人被刀時回報待開槍', () => {
    const ps = mk(['wolf', 'hunter', 'villager'])
    const r = applyDeaths(ps, [{ id: 2, cause: 'wolf' }], ctx())
    expect(r.pending).toEqual([{ type: 'hunter', playerId: 2 }])
  })

  it('獵人被毒時不能開槍', () => {
    const ps = mk(['wolf', 'hunter', 'villager'])
    const r = applyDeaths(ps, [{ id: 2, cause: 'poison' }], ctx())
    expect(r.pending).toEqual([])
  })

  it('關閉「被毒不可開槍」後，獵人被毒仍可開槍', () => {
    const ps = mk(['wolf', 'hunter', 'villager'])
    const o = opts({ hunterBlockedByPoison: false })
    const r = applyDeaths(ps, [{ id: 2, cause: 'poison' }], ctx({}, o))
    expect(r.pending).toEqual([{ type: 'hunter', playerId: 2 }])
  })

  it('白痴被投票時翻牌不死，並失去投票權', () => {
    const ps = mk(['wolf', 'idiot', 'villager'])
    const r = applyDeaths(ps, [{ id: 2, cause: 'vote' }], ctx())
    expect(ps[1].alive).toBe(true)
    expect(ps[1].canVote).toBe(false)
    expect(r.idiotRevealed).toEqual([2])
    expect(r.died).toEqual([])
  })

  it('白痴翻牌後再被投票就會死亡', () => {
    const ps = mk(['wolf', 'idiot', 'villager'])
    applyDeaths(ps, [{ id: 2, cause: 'vote' }], ctx())
    applyDeaths(ps, [{ id: 2, cause: 'vote' }], ctx())
    expect(ps[1].alive).toBe(false)
  })

  it('白痴被狼刀仍然死亡', () => {
    const ps = mk(['wolf', 'idiot', 'villager'])
    applyDeaths(ps, [{ id: 2, cause: 'wolf' }], ctx())
    expect(ps[1].alive).toBe(false)
  })

  it('情侶一方死亡時另一方殉情', () => {
    const ps = mk(['wolf', 'villager', 'seer'])
    const r = applyDeaths(ps, [{ id: 2, cause: 'wolf' }], ctx({ lovers: [2, 3] }))
    expect(ps[2].alive).toBe(false)
    expect(ps[2].cause).toBe('lover')
    expect(r.died).toHaveLength(2)
  })

  it('殉情的獵人仍可開槍（死亡連鎖不會漏掉技能）', () => {
    const ps = mk(['wolf', 'villager', 'hunter'])
    const r = applyDeaths(ps, [{ id: 2, cause: 'wolf' }], ctx({ lovers: [2, 3] }))
    expect(r.pending).toEqual([{ type: 'hunter', playerId: 3 }])
  })

  it('狼美人死亡時被魅惑者殉情', () => {
    const ps = mk(['wolfBeauty', 'villager', 'seer'])
    const r = applyDeaths(ps, [{ id: 1, cause: 'vote' }], ctx({ wolfBeautyId: 1, charmed: 2 }))
    expect(ps[1].alive).toBe(false)
    expect(ps[1].cause).toBe('charm')
    expect(r.died).toHaveLength(2)
  })

  it('已經死亡的人不會被重複結算', () => {
    const ps = mk(['wolf', 'villager'])
    applyDeaths(ps, [{ id: 2, cause: 'wolf' }], ctx())
    const r = applyDeaths(ps, [{ id: 2, cause: 'vote' }], ctx())
    expect(r.died).toEqual([])
    expect(ps[1].cause).toBe('wolf')
  })
})
