import type { GameOptions, MsgObj, Player, Winner } from './types'
import { isGod, isPlainVillager, isWolf } from './roles'
import { seatName } from './speech'

type Faction = 'wolf' | 'good' | 'third'

export function factionOf(
  players: Player[],
  lovers: [number, number] | null,
): (p: Player) => Faction {
  const a = lovers && players.find((p) => p.id === lovers[0])
  const b = lovers && players.find((p) => p.id === lovers[1])
  const cross = !!a && !!b && isWolf(a) !== isWolf(b)
  const wolfPair = !!a && !!b && isWolf(a) && isWolf(b)
  return (p) => {
    if (cross && (p.id === a?.id || p.id === b?.id || p.role === 'cupid')) return 'third'
    if (isWolf(p) || (wolfPair && p.role === 'cupid')) return 'wolf'
    return 'good'
  }
}

export function checkWin(
  players: Player[],
  opts: GameOptions,
  lovers: [number, number] | null = null,
): Winner {
  const faction = factionOf(players, lovers)
  const living = players.filter((p) => p.alive)
  const wolves = living.filter((p) => faction(p) === 'wolf')
  const goods = living.filter((p) => faction(p) === 'good')
  const third = living.filter((p) => faction(p) === 'third')
  const goodGod = (p: Player) => faction(p) === 'good' && isGod(p)
  const goodVillager = (p: Player) => faction(p) === 'good' && isPlainVillager(p)

  if (third.length > 0 && wolves.length === 0 && goods.length === 0) return 'lovers'
  if (wolves.length === 0) return third.length === 0 ? 'good' : null
  if (third.length > 0) return null

  if (opts.winMode === 'side') {
    if (players.some(goodGod) && !living.some(goodGod)) return 'wolf'
    if (players.some(goodVillager) && !living.some(goodVillager)) return 'wolf'
  } else if (goods.length === 0) {
    return 'wolf'
  }

  if (wolves.length >= goods.length) return 'wolf'
  return null
}

export function winReason(
  players: Player[],
  opts: GameOptions,
  winner: Winner,
  lovers: [number, number] | null = null,
): string {
  const faction = factionOf(players, lovers)
  const living = players.filter((p) => p.alive)
  const goodGod = (p: Player) => faction(p) === 'good' && isGod(p)
  const goodVillager = (p: Player) => faction(p) === 'good' && isPlainVillager(p)
  if (winner === 'lovers') return 'win.lovers'
  if (winner === 'good') {
    return players.some((p) => faction(p) === 'third') ? 'win.goodThird' : 'win.good'
  }
  if (winner !== 'wolf') return ''
  if (opts.winMode === 'side') {
    if (players.some(goodGod) && !living.some(goodGod)) return 'win.gods'
    if (players.some(goodVillager) && !living.some(goodVillager)) return 'win.villagers'
  } else if (!living.some((p) => faction(p) === 'good')) {
    return 'win.all'
  }
  return 'win.parity'
}

export function forcedNightWin(
  players: Player[],
  opts: GameOptions,
  lovers: [number, number] | null,
  witchStock: { antidote: boolean; poison: boolean },
  nextNight: number,
): MsgObj | null {
  if (opts.winMode !== 'side') return null
  const faction = factionOf(players, lovers)
  const living = players.filter((p) => p.alive)
  if (living.some((p) => faction(p) === 'third')) return null
  const wolves = living.filter((p) => faction(p) === 'wolf')
  if (wolves.length === 0 || living.some((p) => p.role === 'guard')) return null
  const witch = living.find((p) => p.role === 'witch')
  const onePoisonWipes =
    wolves.length === 1 || (wolves.length === 2 && wolves.every((w) => lovers?.includes(w.id)))
  if (witch && witchStock.poison && onePoisonWipes) return null
  const goodGod = (p: Player) => faction(p) === 'good' && isGod(p)
  const goodVillager = (p: Player) => faction(p) === 'good' && isPlainVillager(p)
  const sides = [
    { label: 'god', had: players.some(goodGod), left: living.filter(goodGod) },
    { label: 'villager', had: players.some(goodVillager), left: living.filter(goodVillager) },
  ]
  for (const side of sides) {
    if (!side.had || side.left.length !== 1) continue
    const last = side.left[0]
    if (last.role === 'hunter') continue
    const selfBlocked = last.id === witch?.id && opts.witchSelfSaveFirstNightOnly && nextNight > 1
    if (witch && witchStock.antidote && !selfBlocked) continue
    return { k: `win.forced.${side.label}`, p: { name: seatName(last) } }
  }
  return null
}
