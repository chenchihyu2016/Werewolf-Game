import { describe, expect, it } from 'vitest'
import { MAX_PLAYERS } from '../../../src/game/presets'
import { hostOf, join, kick, newRoom, rejoin, rename, reorder, transfer, type Seat } from '../lobby'

function room(n: number) {
  const state = newRoom('ABCD')
  for (let i = 1; i <= n; i++) join(state, `P${i}`, `t${i}`)
  return state
}

describe('加入房間', () => {
  it('第一位加入的人成為房主，座位依加入順序', () => {
    const state = room(3)
    expect(state.ownerId).toBe(1)
    expect(state.seats.map((s) => s.name)).toEqual(['P1', 'P2', 'P3'])
  })

  it('空白名字改用預設名字，過長的名字會截斷', () => {
    const state = room(0)
    expect((join(state, '   ', 'a') as Seat).name).toBe('玩家1')
    expect((join(state, '', 'c', 'Player ') as Seat).name).toBe('Player 2')
    expect((join(state, '一二三四五六七八九十十一', 'b') as Seat).name).toBe('一二三四五六七八九十')
  })

  it('人數已滿時不能加入', () => {
    expect(join(room(MAX_PLAYERS), 'X', 'x')).toEqual({ k: 'err.roomFull', p: { n: MAX_PLAYERS } })
  })

  it('加入後可以改名，空白改回預設名字，開局後不能改', () => {
    const state = room(2)
    expect(rename(state, 2, '  小明  ')).toBe(null)
    expect(state.seats[1].name).toBe('小明')
    rename(state, 2, ' ')
    expect(state.seats[1].name).toBe('玩家2')
    state.game = {} as never
    expect(rename(state, 2, 'X')).toEqual({ k: 'err.renameStarted' })
  })

  it('用 token 可以回到原座位', () => {
    expect(rejoin(room(3), 't2')?.id).toBe(2)
    expect(rejoin(room(3), 'nope')).toBe(null)
  })
})

describe('主持人', () => {
  it('房主在線時由房主主持', () => {
    expect(hostOf(room(4), new Set([1, 2, 3, 4]))).toBe(1)
  })

  it('房主掉線時，交給下一個座位的在線玩家，並且會繞回開頭', () => {
    const state = room(4)
    expect(hostOf(state, new Set([3, 4]))).toBe(3)
    reorder(state, [2, 3, 4, 1])
    expect(hostOf(state, new Set([2, 3]))).toBe(2)
  })

  it('房主回來後拿回主持權', () => {
    expect(hostOf(room(4), new Set([1, 3]))).toBe(1)
  })

  it('可以把主持人移交給在線玩家，離線玩家或不存在的座位則拒絕', () => {
    const state = room(4)
    const online = new Set([1, 2, 3])
    expect(transfer(state, 4, online)).not.toBe(null)
    expect(transfer(state, 9, online)).not.toBe(null)
    expect(transfer(state, 3, online)).toBe(null)
    expect(hostOf(state, online)).toBe(3)
    expect(kick(state, 3)).not.toBe(null)
  })
})

describe('座位調整', () => {
  it('依新順序排列座位', () => {
    const state = room(3)
    expect(reorder(state, [3, 1, 2])).toBe(null)
    expect(state.seats.map((s) => s.id)).toEqual([3, 1, 2])
  })

  it('名單和目前座位不一致時拒絕', () => {
    const state = room(3)
    expect(reorder(state, [1, 2])).not.toBe(null)
    expect(reorder(state, [1, 1, 2])).not.toBe(null)
    expect(reorder(state, 'x' as unknown as number[])).not.toBe(null)
    expect(state.seats.map((s) => s.id)).toEqual([1, 2, 3])
  })

  it('可以移除玩家，但不能移除房主', () => {
    const state = room(3)
    expect(kick(state, 2)).toBe(null)
    expect(kick(state, 1)).not.toBe(null)
    expect(state.seats.map((s) => s.id)).toEqual([1, 3])
  })
})
