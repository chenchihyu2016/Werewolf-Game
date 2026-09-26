import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useGameStore } from '../game'
import { mk } from '../../game/__tests__/helpers'
import type { RoleKey } from '../../game/types'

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
    toDawn(game)
    game.chooseVote(4)
    game.castVote()
    expect(game.lastVotedOut).toBe(4)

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

    toDawn(game)
    game.knightDuel(2)
    expect(game.byId(2)?.alive).toBe(true)
  })
})
