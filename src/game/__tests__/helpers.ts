import type { GameOptions, Player, RoleKey } from '../types'
import { DEFAULT_OPTIONS } from '../types'

export function mk(roles: RoleKey[]): Player[] {
  return roles.map((role, i) => ({
    id: i + 1,
    seat: i + 1,
    name: `P${i + 1}`,
    role,
    alive: true,
    cause: null,
    deadOn: null,
    canVote: true,
    idiotRevealed: false,
  }))
}

export const opts = (over: Partial<GameOptions> = {}): GameOptions => ({
  ...DEFAULT_OPTIONS,
  ...over,
})

export const kill = (players: Player[], ...ids: number[]) => {
  ids.forEach((id) => {
    const p = players.find((x) => x.id === id)
    if (p) p.alive = false
  })
  return players
}
