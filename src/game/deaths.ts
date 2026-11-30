import type { DeathCause, GameOptions, MsgObj, Player } from './types'
import type { DeathSeed } from './resolve'

export interface PendingAbility {
  type: 'hunter'
  playerId: number
}

export interface DeathContext {
  opts: GameOptions
  dayLabel: MsgObj
  lovers: [number, number] | null
  charmed: number | null
  wolfBeautyId: number | null
}

export interface DeathOutcome {
  died: DeathSeed[]
  idiotRevealed: number[]
  pending: PendingAbility[]
}

function hunterCanShoot(cause: DeathCause, opts: GameOptions): boolean {
  if (cause === 'poison' && opts.hunterBlockedByPoison) return false
  return true
}

export function applyDeaths(
  players: Player[],
  seeds: DeathSeed[],
  ctx: DeathContext,
): DeathOutcome {
  const find = (id: number) => players.find((p) => p.id === id)
  const queue: DeathSeed[] = [...seeds]
  const died: DeathSeed[] = []
  const idiotRevealed: number[] = []
  const pending: PendingAbility[] = []

  while (queue.length > 0) {
    const seed = queue.shift() as DeathSeed
    const p = find(seed.id)
    if (!p || !p.alive) continue

    if (p.role === 'idiot' && seed.cause === 'vote' && !p.idiotRevealed) {
      p.idiotRevealed = true
      p.canVote = false
      idiotRevealed.push(p.id)
      continue
    }

    p.alive = false
    p.cause = seed.cause
    p.deadOn = ctx.dayLabel
    died.push({ id: p.id, cause: seed.cause })

    if (ctx.lovers) {
      const [a, b] = ctx.lovers
      if (p.id === a) queue.push({ id: b, cause: 'lover' })
      else if (p.id === b) queue.push({ id: a, cause: 'lover' })
    }

    if (ctx.wolfBeautyId !== null && p.id === ctx.wolfBeautyId && ctx.charmed !== null) {
      queue.push({ id: ctx.charmed, cause: 'charm' })
    }

    if (p.role === 'hunter' && hunterCanShoot(seed.cause, ctx.opts)) {
      pending.push({ type: 'hunter', playerId: p.id })
    }
  }

  return { died, idiotRevealed, pending }
}
