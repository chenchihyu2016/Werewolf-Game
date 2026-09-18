import type { GameOptions, Player, RoleKey } from './types'

export type NightStepId =
  'open' | 'cupid' | 'guard' | 'wolf' | 'wolfBeauty' | 'witch' | 'seer' | 'gravekeeper' | 'dawn'

/**
 * 依場上角色組出今晚的流程。
 *
 * callDeadRoles 開啟時，即使該角色已出局仍保留步驟 —— 否則玩家閉著眼睛
 * 也能從「今晚少念了一段」推出那個角色已經死了。
 */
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
