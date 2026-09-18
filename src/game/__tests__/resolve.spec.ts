import { describe, expect, it } from 'vitest'
import { resolveNightSeeds, emptyNightActions } from '../resolve'
import { opts } from './helpers'

const act = (over: Partial<ReturnType<typeof emptyNightActions>>) => ({
  ...emptyNightActions(),
  ...over,
})

describe('resolveNightSeeds', () => {
  it('沒有守護也沒有解藥時，被刀的人死亡', () => {
    expect(resolveNightSeeds(act({ wolfTarget: 3 }), opts())).toEqual([{ id: 3, cause: 'wolf' }])
  })

  it('空刀時沒有人死亡', () => {
    expect(resolveNightSeeds(act({}), opts())).toEqual([])
  })

  it('被守衛守住時不死', () => {
    expect(resolveNightSeeds(act({ wolfTarget: 3, guardTarget: 3 }), opts())).toEqual([])
  })

  it('被女巫解藥救回時不死', () => {
    expect(resolveNightSeeds(act({ wolfTarget: 3, witchSave: true }), opts())).toEqual([])
  })

  it('守衛守錯人時該死的還是會死', () => {
    expect(resolveNightSeeds(act({ wolfTarget: 3, guardTarget: 5 }), opts())).toEqual([
      { id: 3, cause: 'wolf' },
    ])
  })

  it('同守同救：設定開啟時死亡', () => {
    const a = act({ wolfTarget: 3, guardTarget: 3, witchSave: true })
    expect(resolveNightSeeds(a, opts({ sameGuardSameSaveDies: true }))).toEqual([
      { id: 3, cause: 'wolf' },
    ])
  })

  it('同守同救：設定關閉時存活', () => {
    const a = act({ wolfTarget: 3, guardTarget: 3, witchSave: true })
    expect(resolveNightSeeds(a, opts({ sameGuardSameSaveDies: false }))).toEqual([])
  })

  it('毒藥無視守護，一定死亡', () => {
    expect(resolveNightSeeds(act({ guardTarget: 4, witchPoison: 4 }), opts())).toEqual([
      { id: 4, cause: 'poison' },
    ])
  })

  it('同一人同時被刀與被毒時只算一次，且死因為毒', () => {
    const seeds = resolveNightSeeds(act({ wolfTarget: 2, witchPoison: 2 }), opts())
    expect(seeds).toEqual([{ id: 2, cause: 'poison' }])
  })
})
