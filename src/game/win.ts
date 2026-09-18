import type { GameOptions, Player, Winner } from './types'
import { isGod, isPlainVillager, isWolf } from './roles'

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

  if (lovers) {
    const a = players.find((p) => p.id === lovers[0])
    const b = players.find((p) => p.id === lovers[1])
    if (a?.alive && b?.alive && living.length === 2 && isWolf(a) !== isWolf(b)) {
      return 'lovers'
    }
  }

  if (wolves.length === 0) return 'good'

  if (opts.winMode === 'side') {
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
