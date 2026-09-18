import { describe, expect, it } from 'vitest'
import { checkWin } from '../win'
import { kill, mk, opts } from './helpers'

describe('checkWin', () => {
  it('狼人全部出局時好人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'villager']), 1, 2)
    expect(checkWin(ps, opts())).toBe('good')
  })

  it('遊戲尚未結束時回傳 null', () => {
    const ps = mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager', 'villager'])
    expect(checkWin(ps, opts())).toBeNull()
  })

  it('屠邊：神職全部出局時狼人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager', 'villager']), 3, 4)
    expect(checkWin(ps, opts({ winMode: 'side' }))).toBe('wolf')
  })

  it('屠邊：平民全部出局時狼人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'hunter', 'villager', 'villager']), 6, 7)
    expect(checkWin(ps, opts({ winMode: 'side' }))).toBe('wolf')
  })

  it('屠城：平民死光但神職還在時遊戲繼續', () => {
    const ps = kill(
      mk(['wolf', 'wolf', 'seer', 'witch', 'hunter', 'guard', 'villager', 'villager']),
      7,
      8,
    )
    expect(checkWin(ps, opts({ winMode: 'all' }))).toBeNull()
  })

  it('狼人數量追平好人時狼人獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch', 'villager', 'villager']), 5, 6)
    expect(checkWin(ps, opts())).toBe('wolf')
  })

  it('跨陣營情侶只剩兩人時第三方獲勝', () => {
    const ps = kill(mk(['wolf', 'villager', 'seer', 'witch']), 3, 4)
    expect(checkWin(ps, opts(), [1, 2])).toBe('lovers')
  })

  it('同陣營情侶只剩兩人時不算第三方獲勝', () => {
    const ps = kill(mk(['wolf', 'wolf', 'seer', 'witch']), 3, 4)
    expect(checkWin(ps, opts(), [1, 2])).toBe('wolf')
  })

  it('板子裡本來就沒有平民時不會誤判狼勝', () => {
    const ps = mk(['wolf', 'seer', 'witch', 'hunter', 'guard'])
    expect(checkWin(ps, opts({ winMode: 'side' }))).toBeNull()
  })
})
