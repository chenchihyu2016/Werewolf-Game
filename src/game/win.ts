import type { GameOptions, Player, Winner } from './types'
import { isGod, isPlainVillager, isWolf } from './roles'

/**
 * 勝負判定。
 *
 * 屠邊：狼人殺光所有神職、或殺光所有平民即獲勝。
 * 屠城：狼人要殺光所有好人才獲勝。
 * 跨陣營情侶：場上只剩這兩人時，情侶為第三方獲勝。
 */
export function checkWin(
  players: Player[],
  opts: GameOptions,
  lovers: [number, number] | null = null,
): Winner {
  const living = players.filter((p) => p.alive)
  const wolves = living.filter(isWolf)
  const goods = living.filter((p) => !isWolf(p))
  const gods = living.filter(isGod)
  const villagers = living.filter(isPlainVillager)

  // 第三方情侶優先判定：只剩兩人且分屬不同陣營
  if (lovers) {
    const a = players.find((p) => p.id === lovers[0])
    const b = players.find((p) => p.id === lovers[1])
    if (a?.alive && b?.alive && living.length === 2 && isWolf(a) !== isWolf(b)) {
      return 'lovers'
    }
  }

  if (wolves.length === 0) return 'good'

  if (opts.winMode === 'side') {
    // 板子裡本來就沒有的類別不算被「屠光」，否則無神板會瞬間判狼勝
    const hadGods = players.some(isGod)
    const hadVillagers = players.some(isPlainVillager)
    if (hadGods && gods.length === 0) return 'wolf'
    if (hadVillagers && villagers.length === 0) return 'wolf'
  } else if (goods.length === 0) {
    return 'wolf'
  }

  if (wolves.length >= goods.length) return 'wolf'
  return null
}
