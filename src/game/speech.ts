import type { MsgObj, Player } from './types'
import type { DeathSeed } from './resolve'

export const seatName = (p: Pick<Player, 'seat' | 'name'>): MsgObj => ({
  k: 'seatName',
  p: { seat: p.seat, name: p.name },
})

export function speechAnchor(players: Player[], died: DeathSeed[], rand: number): number {
  const alive = players.filter((p) => p.alive)
  if (died.length) {
    return Math.max(...died.map((d) => players.find((p) => p.id === d.id)?.seat ?? 0))
  }
  return (alive[Math.floor(rand * alive.length)]?.seat ?? 1) - 1
}

export function speechOrder(players: Player[], anchor: number): Player[] {
  const alive = players.filter((p) => p.alive)
  const i = alive.findIndex((p) => p.seat > anchor)
  return i <= 0 ? alive : [...alive.slice(i), ...alive.slice(0, i)]
}
