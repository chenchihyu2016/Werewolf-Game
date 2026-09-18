import type { DeathCause, GameOptions } from './types'

export interface DeathSeed {
  id: number
  cause: DeathCause
}

export interface NightActions {
  guardTarget: number | null
  wolfTarget: number | null
  witchSave: boolean
  witchPoison: number | null
  seerTarget: number | null
  charmTarget: number | null
}

export const emptyNightActions = (): NightActions => ({
  guardTarget: null,
  wolfTarget: null,
  witchSave: false,
  witchPoison: null,
  seerTarget: null,
  charmTarget: null,
})

/**
 * 把一晚的行動換算成「死亡種子」，不直接改動玩家 —— 連鎖死亡交給 applyDeaths 處理。
 */
export function resolveNightSeeds(actions: NightActions, opts: GameOptions): DeathSeed[] {
  const seeds: DeathSeed[] = []
  const { wolfTarget, guardTarget, witchSave, witchPoison } = actions

  if (wolfTarget !== null) {
    const guarded = guardTarget !== null && guardTarget === wolfTarget
    let dies: boolean
    if (guarded && witchSave) {
      // 同守同救：守衛與解藥同時作用時，多數玩法判定為死亡
      dies = opts.sameGuardSameSaveDies
    } else if (guarded || witchSave) {
      dies = false
    } else {
      dies = true
    }
    if (dies) seeds.push({ id: wolfTarget, cause: 'wolf' })
  }

  if (witchPoison !== null) {
    // 同一人同時被刀與被毒時，以毒為死因 —— 毒死的獵人不能開槍，取較嚴格的一方。
    const existing = seeds.findIndex((s) => s.id === witchPoison)
    if (existing >= 0) seeds.splice(existing, 1)
    seeds.push({ id: witchPoison, cause: 'poison' })
  }

  return seeds
}
