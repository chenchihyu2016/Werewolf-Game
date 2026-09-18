import { describe, expect, it } from 'vitest'
import { BOARDS, MAX_PLAYERS, MIN_PLAYERS, countsTotal } from '../presets'
import { ROLES } from '../roles'
import type { RoleKey } from '../types'

describe('BOARDS', () => {
  const entries = Object.entries(BOARDS).map(([n, boards]) => [Number(n), boards] as const)

  it('涵蓋 7 到 16 人的每一種人數', () => {
    for (let n = MIN_PLAYERS; n <= MAX_PLAYERS; n++) {
      expect(BOARDS[n], `缺少 ${n} 人的板子`).toBeDefined()
      expect(BOARDS[n].length).toBeGreaterThan(0)
    }
  })

  it.each(entries)('%i 人的每個板子角色總數都等於人數', (n, boards) => {
    boards.forEach((b) => {
      expect(countsTotal(b.counts), `${b.label}（${b.id}）人數對不上`).toBe(n)
    })
  })

  it.each(entries)('%i 人的板子都有狼、有神、有平民', (_n, boards) => {
    boards.forEach((b) => {
      const keys = Object.keys(b.counts) as RoleKey[]
      const has = (fn: (r: RoleKey) => boolean) => keys.some((r) => (b.counts[r] ?? 0) > 0 && fn(r))
      expect(
        has((r) => ROLES[r].team === 'wolf'),
        `${b.id} 沒有狼`,
      ).toBe(true)
      expect(
        has((r) => ROLES[r].team === 'good' && ROLES[r].god),
        `${b.id} 沒有神職`,
      ).toBe(true)
      expect(
        has((r) => r === 'villager'),
        `${b.id} 沒有平民`,
      ).toBe(true)
    })
  })

  it.each(entries)('%i 人的狼數不超過好人數', (_n, boards) => {
    boards.forEach((b) => {
      const keys = Object.keys(b.counts) as RoleKey[]
      const wolves = keys
        .filter((r) => ROLES[r].team === 'wolf')
        .reduce((s, r) => s + (b.counts[r] ?? 0), 0)
      const goods = keys
        .filter((r) => ROLES[r].team === 'good')
        .reduce((s, r) => s + (b.counts[r] ?? 0), 0)
      expect(wolves, `${b.id} 狼太多`).toBeLessThan(goods)
    })
  })

  it('每個板子 id 都是唯一的', () => {
    const ids = entries.flatMap(([, boards]) => boards.map((b) => b.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('第一個板子一律是新手局，且只用核心角色', () => {
    entries.forEach(([n, boards]) => {
      expect(boards[0].tier, `${n} 人的第一個板子不是新手局`).toBe('novice')
      ;(Object.keys(boards[0].counts) as RoleKey[]).forEach((r) => {
        if ((boards[0].counts[r] ?? 0) > 0) {
          expect(ROLES[r].tier, `${n} 人新手局含非核心角色 ${r}`).toBe('core')
        }
      })
    })
  })
})
