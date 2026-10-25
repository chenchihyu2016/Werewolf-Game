import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useGameStore } from '../game'
import { mk } from '../../game/__tests__/helpers'

function dawnAfter(wolfTarget: number | null, poison: number | null = null) {
  const game = useGameStore()
  game.players = mk(['wolf', 'witch', 'villager', 'villager', 'villager', 'villager', 'wolf'])
  game.beginNight()
  game.setAction('wolfTarget', wolfTarget)
  game.setAction('witchPoison', poison)
  while (game.phase === 'night') game.advanceNight()
  return game.speechOrder.map((p) => p.id)
}

beforeEach(() => setActivePinia(createPinia()))

describe('白天發言順序', () => {
  it('從死者的下一位開始', () => {
    expect(dawnAfter(3)).toEqual([4, 5, 6, 7, 1, 2])
  })

  it('多人死亡時，從座位號最大的死者下一位開始', () => {
    expect(dawnAfter(5, 2)).toEqual([6, 7, 1, 3, 4])
  })

  it('最後一個座位死亡時，繞回 1 號', () => {
    expect(dawnAfter(7)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('平安夜從隨機一位存活玩家開始，順序仍依座位', () => {
    const order = dawnAfter(null)
    expect(order).toHaveLength(7)
    const start = order[0]
    expect(order).toEqual(order.map((_, i) => ((start - 1 + i) % 7) + 1))
  })
})
