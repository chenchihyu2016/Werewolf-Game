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
    const thirdParty = (p: Player) => p.id === a?.id || p.id === b?.id || p.role === 'cupid'
    if (a?.alive && b?.alive && isWolf(a) !== isWolf(b) && living.every(thirdParty)) {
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

export function winReason(players: Player[], opts: GameOptions, winner: Winner): string {
  const living = players.filter((p) => p.alive)
  if (winner === 'lovers') return '場上只剩跨陣營的情侶與丘比特，第三方獲勝。'
  if (winner === 'good') return '狼人全部出局。'
  if (winner !== 'wolf') return ''
  if (opts.winMode === 'side') {
    if (players.some(isGod) && !living.some(isGod)) return '神職全部出局（屠邊）。'
    if (players.some(isPlainVillager) && !living.some(isPlainVillager)) {
      return '平民全部出局（屠邊）。'
    }
  } else if (!living.some((p) => !isWolf(p))) {
    return '好人全部出局（屠城）。'
  }
  return '存活的狼人數已追平好人。'
}

export function forcedNightWin(
  players: Player[],
  opts: GameOptions,
  lovers: [number, number] | null,
  witchStock: { antidote: boolean; poison: boolean },
  nextNight: number,
): string | null {
  if (opts.winMode !== 'side' || lovers) return null
  const living = players.filter((p) => p.alive)
  const wolves = living.filter(isWolf)
  if (wolves.length === 0 || living.some((p) => p.role === 'guard')) return null
  const witch = living.find((p) => p.role === 'witch')
  if (witch && witchStock.poison && wolves.length === 1) return null
  const sides = [
    { label: '神職', had: players.some(isGod), left: living.filter(isGod) },
    { label: '平民', had: players.some(isPlainVillager), left: living.filter(isPlainVillager) },
  ]
  for (const side of sides) {
    if (!side.had || side.left.length !== 1) continue
    const last = side.left[0]
    if (last.role === 'hunter') continue
    const selfBlocked = last.id === witch?.id && opts.witchSelfSaveFirstNightOnly && nextNight > 1
    if (witch && witchStock.antidote && !selfBlocked) continue
    return `最後一位${side.label} ${last.name} 今晚無法被保護，狼人必定得手，提前結束。`
  }
  return null
}
