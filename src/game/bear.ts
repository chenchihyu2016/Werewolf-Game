import type { GameOptions, Player } from './types'
import { ROLES } from './roles'

/**
 * 熊人每天早上的鄰座偵測。
 *
 * 鄰座是「座位順序上最近的存活玩家」，已出局的人會被跳過。
 * 隱狼是否觸發咆哮由設定決定 —— 預設不觸發，與預言家驗不出他保持一致。
 */
export function bearGrowls(players: Player[], bearId: number, opts: GameOptions): boolean {
  const bear = players.find((p) => p.id === bearId)
  if (!bear || !bear.alive) return false

  const living = [...players].filter((p) => p.alive).sort((a, b) => a.seat - b.seat)
  if (living.length <= 1) return false

  const index = living.findIndex((p) => p.id === bearId)
  if (index < 0) return false

  const left = living[(index - 1 + living.length) % living.length]
  const right = living[(index + 1) % living.length]

  const countsAsWolf = (p: Player) => {
    if (p.role === 'hiddenWolf') return opts.hiddenWolfTriggersBear
    return ROLES[p.role].team === 'wolf'
  }

  return countsAsWolf(left) || countsAsWolf(right)
}
