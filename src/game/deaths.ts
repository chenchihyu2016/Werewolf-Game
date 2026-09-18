import type { DeathCause, GameOptions, Player } from './types'
import type { DeathSeed } from './resolve'

/** 需要玩家再做一次選擇的技能，無法自動結算，必須交回互動層。 */
export interface PendingAbility {
  type: 'hunter'
  playerId: number
}

export interface DeathContext {
  opts: GameOptions
  /** 死亡時間標籤，例如「第 2 夜」 */
  dayLabel: string
  lovers: [number, number] | null
  charmed: number | null
  wolfBeautyId: number | null
}

export interface DeathOutcome {
  died: DeathSeed[]
  /** 白痴翻牌存活的人 */
  idiotRevealed: number[]
  pending: PendingAbility[]
}

function hunterCanShoot(cause: DeathCause, opts: GameOptions): boolean {
  if (cause === 'poison' && opts.hunterBlockedByPoison) return false
  return true
}

/**
 * 死亡佇列。
 *
 * 死亡會連鎖：狼刀情侶其中一人 → 另一人殉情 → 殉情者是獵人 → 開槍 → 打中另一對情侶…
 * 所以這裡用佇列逐一處理，而不是一次算完。需要玩家再選目標的技能（獵人）
 * 不在這裡解決，而是回報到 pending，由互動層拿到選擇後再餵新的種子進來。
 *
 * 會就地修改傳入的 players。
 */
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

    // 白痴被投票時翻牌不死，但失去投票權；被刀或被毒仍會死。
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

    // 連鎖一：情侶殉情
    if (ctx.lovers) {
      const [a, b] = ctx.lovers
      if (p.id === a) queue.push({ id: b, cause: 'lover' })
      else if (p.id === b) queue.push({ id: a, cause: 'lover' })
    }

    // 連鎖二：狼美人死亡，被魅惑者殉情
    if (ctx.wolfBeautyId !== null && p.id === ctx.wolfBeautyId && ctx.charmed !== null) {
      queue.push({ id: ctx.charmed, cause: 'charm' })
    }

    // 連鎖三：獵人開槍需要選目標，交回互動層
    if (p.role === 'hunter' && hunterCanShoot(seed.cause, ctx.opts)) {
      pending.push({ type: 'hunter', playerId: p.id })
    }
  }

  return { died, idiotRevealed, pending }
}
