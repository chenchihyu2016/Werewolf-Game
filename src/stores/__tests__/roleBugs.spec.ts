import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { useGameStore } from '../game'
import { mk } from '../../game/__tests__/helpers'
import type { RoleKey } from '../../game/types'
import { translate } from '../../i18n'

function setup(roles: RoleKey[]) {
  const game = useGameStore()
  game.players = mk(roles)
  game.beginNight()
  return game
}

function toDawn(game: ReturnType<typeof useGameStore>) {
  while (game.phase === 'night') game.advanceNight()
}

beforeEach(() => setActivePinia(createPinia()))

describe('守衛', () => {
  it('空守一晚後，前一晚守過的人可以再守', () => {
    const game = setup(['wolf', 'guard', 'villager', 'villager'])
    game.setAction('guardTarget', 3)
    toDawn(game)
    expect(game.lastGuard).toBe(3)

    game.beginNight()
    game.setAction('guardTarget', null)
    toDawn(game)
    expect(game.lastGuard).toBe(null)
  })
})

describe('守墓人', () => {
  it('當天沒有投票時，不能拿到前幾天被投出的人', () => {
    const game = setup(['wolf', 'wolf', 'gravekeeper', 'villager', 'villager', 'villager'])
    game.setOption('winMode', 'all')
    toDawn(game)
    game.chooseVote(4)
    game.castVote()
    expect(game.lastVotedOut).toBe(4)

    game.endDusk()
    toDawn(game)
    game.detonate(1, null)
    expect(game.lastVotedOut).toBe(null)
  })

  it('新的一局不能沿用上一局的投票結果', () => {
    const game = useGameStore()
    game.lastVotedOut = 3
    game.startGame()
    expect(game.lastVotedOut).toBe(null)
  })
})

describe('騎士', () => {
  it('每局只能決鬥一次', () => {
    const game = setup(['wolf', 'wolf', 'knight', 'villager', 'villager', 'villager', 'villager'])
    toDawn(game)
    game.knightDuel(1)
    expect(game.byId(1)?.alive).toBe(false)
    expect(game.knightDueled).toBe(true)
    expect(game.dayStep).toBe('dusk')

    game.endDusk()
    toDawn(game)
    game.knightDuel(2)
    expect(game.byId(2)?.alive).toBe(true)
  })
})

describe('白天連鎖死亡', () => {
  it('投出情侶之一時，回傳的死者包含殉情的另一人，法官才念得到', () => {
    const game = setup(['wolf', 'wolf', 'villager', 'villager', 'villager', 'villager', 'villager'])
    game.setLovers(3, 4)
    toDawn(game)
    game.chooseVote(3)
    expect(game.castVote()).toEqual([3, 4])
  })

  it('投出狼美人時，回傳的死者包含被魅惑的人', () => {
    const game = setup([
      'wolf',
      'wolfBeauty',
      'wolf',
      'villager',
      'villager',
      'villager',
      'villager',
    ])
    game.setAction('charmTarget', 5)
    toDawn(game)
    game.chooseVote(2)
    expect(game.castVote()).toEqual([2, 5])
  })
})

describe('白天結束前先停在黃昏', () => {
  it('投票、自爆、騎士決鬥、投出的獵人開槍後，不直接進入夜晚', () => {
    const game = setup([
      'wolf',
      'wolf',
      'wolf',
      'knight',
      'hunter',
      'villager',
      'villager',
      'villager',
      'villager',
    ])
    const day = () => {
      game.endDusk()
      toDawn(game)
    }
    toDawn(game)

    game.chooseVote(6)
    game.castVote()
    expect([game.phase, game.dayStep]).toEqual(['day', 'dusk'])

    day()
    game.detonate(1, null)
    expect([game.phase, game.dayStep]).toEqual(['day', 'dusk'])

    day()
    game.knightDuel(2)
    expect([game.phase, game.dayStep]).toEqual(['day', 'dusk'])

    day()
    game.chooseVote(5)
    game.castVote()
    expect(game.dayStep).toBe('hunter')
    game.hunterShoot(7)
    expect([game.phase, game.dayStep]).toEqual(['day', 'dusk'])
  })

  it('遊戲結束時直接進入結算，不停在黃昏', () => {
    const game = setup(['wolf', 'knight', 'villager', 'villager'])
    toDawn(game)
    game.knightDuel(1)
    expect(game.winner).toBe('good')
  })
})

describe('設定保存', () => {
  it('設定頁與遊戲中改的設定，重新整理後要還在', async () => {
    const store = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    })
    const game = useGameStore()
    game.setOption('musicVolume', 20)
    game.names[0] = '小明'
    await nextTick()

    setActivePinia(createPinia())
    const reloaded = useGameStore()
    reloaded.restore()
    expect(reloaded.options.musicVolume).toBe(20)
    expect(reloaded.names[0]).toBe('小明')
    vi.unstubAllGlobals()
  })
})

describe('提前結束', () => {
  it('天黑前最後一位神職無法被保護時，直接結算並寫出原因', () => {
    const game = setup(['wolf', 'wolf', 'seer', 'villager', 'villager', 'villager'])
    toDawn(game)
    game.chooseVote(4)
    game.castVote()
    game.endDusk()
    expect(game.phase).toBe('result')
    expect(game.winner).toBe('wolf')
    expect(translate('zh-TW', game.winReasonText)).toContain('提前結束')
  })
})
