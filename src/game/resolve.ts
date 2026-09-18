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

export function resolveNightSeeds(actions: NightActions, opts: GameOptions): DeathSeed[] {
  const seeds: DeathSeed[] = []
  const { wolfTarget, guardTarget, witchSave, witchPoison } = actions

  if (wolfTarget !== null) {
    const guarded = guardTarget !== null && guardTarget === wolfTarget
    let dies: boolean
    if (guarded && witchSave) {
      dies = opts.sameGuardSameSaveDies
    } else if (guarded || witchSave) {
      dies = false
    } else {
      dies = true
    }
    if (dies) seeds.push({ id: wolfTarget, cause: 'wolf' })
  }

  if (witchPoison !== null) {
    const existing = seeds.findIndex((s) => s.id === witchPoison)
    if (existing >= 0) seeds.splice(existing, 1)
    seeds.push({ id: witchPoison, cause: 'poison' })
  }

  return seeds
}
