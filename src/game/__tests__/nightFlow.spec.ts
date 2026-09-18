import { describe, expect, it } from 'vitest'
import { buildNightSteps } from '../nightFlow'
import { kill, mk, opts } from './helpers'

describe('buildNightSteps', () => {
  it('核心板的夜晚順序為 守衛 → 狼人 → 女巫 → 預言家', () => {
    const ps = mk(['wolf', 'seer', 'witch', 'guard', 'villager'])
    expect(buildNightSteps(ps, opts(), 1)).toEqual([
      'open',
      'guard',
      'wolf',
      'witch',
      'seer',
      'dawn',
    ])
  })

  it('沒有守衛的板子不會出現守衛步驟', () => {
    const ps = mk(['wolf', 'seer', 'witch', 'villager'])
    expect(buildNightSteps(ps, opts(), 1)).not.toContain('guard')
  })

  it('角色已出局時仍保留步驟，避免從流程長短推出身分', () => {
    const ps = kill(mk(['wolf', 'seer', 'witch', 'guard']), 3)
    expect(buildNightSteps(ps, opts({ callDeadRoles: true }), 2)).toContain('witch')
  })

  it('關閉照常呼叫後，已出局角色的步驟會被略過', () => {
    const ps = kill(mk(['wolf', 'seer', 'witch', 'guard']), 3)
    expect(buildNightSteps(ps, opts({ callDeadRoles: false }), 2)).not.toContain('witch')
  })

  it('丘比特只在第一夜出現', () => {
    const ps = mk(['wolf', 'seer', 'cupid', 'villager'])
    expect(buildNightSteps(ps, opts(), 1)).toContain('cupid')
    expect(buildNightSteps(ps, opts(), 2)).not.toContain('cupid')
  })
})
