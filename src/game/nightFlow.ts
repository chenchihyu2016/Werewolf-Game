import type { GameOptions, Player, RoleKey } from './types'

export type NightStepId =
  'open' | 'cupid' | 'guard' | 'wolf' | 'wolfBeauty' | 'witch' | 'seer' | 'gravekeeper' | 'dawn'

export function buildNightSteps(
  players: Player[],
  opts: GameOptions,
  night: number,
): NightStepId[] {
  const exists = (role: RoleKey) =>
    players.some((p) => p.role === role && (opts.callDeadRoles || p.alive))

  const steps: NightStepId[] = ['open']
  if (night === 1 && exists('cupid')) steps.push('cupid')
  if (exists('guard')) steps.push('guard')
  steps.push('wolf')
  if (exists('wolfBeauty')) steps.push('wolfBeauty')
  if (exists('witch')) steps.push('witch')
  if (exists('seer')) steps.push('seer')
  if (exists('gravekeeper')) steps.push('gravekeeper')
  steps.push('dawn')
  return steps
}
