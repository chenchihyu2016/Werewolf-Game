import { describe, expect, it } from 'vitest'
import { BOARDS } from '../../../src/game/presets'
import { isWolf, ROLES } from '../../../src/game/roles'
import { checkWin } from '../../../src/game/win'
import { handle, join, newRoom, viewFor, type ClientMessage, type RoomState } from '../lobby'
import { nextWake, tick, type Rng } from '../engine'
import { botMove } from '../bot'

function mulberry32(seed: number): Rng {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FUZZ: ((rng: Rng, ids: number[]) => ClientMessage)[] = [
  (r, ids) => ({ t: 'act', a: { t: 'vote', target: ids[Math.floor(r() * ids.length)] } }),
  (r, ids) => ({ t: 'act', a: { t: 'wolf', target: ids[Math.floor(r() * ids.length)] } }),
  (r, ids) => ({ t: 'act', a: { t: 'seer', target: ids[Math.floor(r() * ids.length)] } }),
  (r, ids) => ({ t: 'act', a: { t: 'shoot', target: ids[Math.floor(r() * ids.length)] } }),
  () => ({ t: 'act', a: { t: 'witch', save: true, poison: null } }),
  () => ({ t: 'act', a: { t: 'done' } }),
  () => ({ t: 'act', a: { t: 'detonate', take: null } }),
  () => ({ t: 'act', a: { t: 'ready' } }),
  () => ({ t: 'act', a: {} as never }),
  () => ({ t: 'start' }),
  () => ({ t: 'kick', id: 2 }),
]

interface Outcome {
  room: RoomState
  steps: number
  problems: string[]
}

export function simulate(boardId: string, count: number, seed: number): Outcome {
  const rng = mulberry32(seed)
  const room = newRoom('SIM0')
  for (let i = 1; i <= count; i++) join(room, `P${i}`, `t${i}`)
  const board = BOARDS[count].find((b) => b.id === boardId)!
  room.boardId = board.id
  room.counts = { ...board.counts }
  const coin = () => rng() < 0.5
  room.options = {
    ...room.options,
    winMode: coin() ? 'side' : 'all',
    sameGuardSameSaveDies: coin(),
    witchSelfSaveFirstNightOnly: coin(),
    witchNoDoubleSameNight: coin(),
    hunterBlockedByPoison: coin(),
    callDeadRoles: coin(),
    hiddenWolfTriggersBear: coin(),
    nightSeconds: coin() ? 0 : 60,
    voteSeconds: coin() ? 0 : 60,
  }
  const ids = room.seats.map((s) => s.id)
  const online = new Set(ids)
  const problems: string[] = []
  let now = 1_000_000
  const err = handle(room, 1, { t: 'start' }, online, now, rng)
  if (err) return { room, steps: 0, problems: [`start: ${err}`] }
  const g = room.game!
  const witchUses = { antidote: 0, poison: 0 }
  let guardPrev: number | null = null
  let lastNight = 0

  let steps = 0
  for (; steps < 20_000 && g.stage.k !== 'result'; steps++) {
    let moved = false
    for (const id of [...ids].sort(() => rng() - 0.5)) {
      const view = viewFor(room, id, online)
      const leaked = view.game!.players.find((p) => p.id !== id && p.role !== null)
      if (leaked && view.game!.stage.k !== 'result' && !view.game!.observer)
        problems.push(`洩漏：${id} 看得到 ${leaked.id} 的身分（${g.stage.k}）`)
      if (view.game!.observer && (g.lastWords.includes(id) || g.pendingHunters.includes(id))) {
        problems.push(`觀察者模式太早開啟：${id}`)
      }
      if (view.game!.observer && view.game!.me.alive) problems.push(`活人進入觀察者模式：${id}`)
      if (g.stage.k === 'lastWords' && g.stage.id === id && g.flow === 'dawn' && g.night > 1) {
        const cause = g.players.find((p) => p.id === id)!.cause
        if (cause === 'wolf' || cause === 'poison')
          problems.push(`第 ${g.night} 夜死者有遺言：${id}`)
      }
      const move = botMove(view, rng)
      if (!move) continue
      const before = { ...g.witchStock }
      const e = handle(room, id, move, online, now, rng)
      if (e) problems.push(`機器人的合法操作被拒絕：${id} ${JSON.stringify(move)} → ${e}`)
      else moved = true
      if (before.antidote && !g.witchStock.antidote) witchUses.antidote++
      if (before.poison && !g.witchStock.poison) witchUses.poison++
    }
    if (rng() < 0.3) {
      const who = ids[Math.floor(rng() * ids.length)]
      const fuzz = FUZZ[Math.floor(rng() * FUZZ.length)](rng, [...ids, 999])
      const deadBefore = new Set(g.players.filter((p) => !p.alive).map((p) => p.id))
      handle(room, who, fuzz, online, now, rng)
      g.players.forEach((p) => {
        if (deadBefore.has(p.id) && p.alive) problems.push(`死而復生：${p.id}`)
      })
    }
    if (g.night !== lastNight) {
      if (g.lastGuard !== null && g.lastGuard === guardPrev)
        problems.push(`守衛連守：${g.lastGuard}`)
      guardPrev = g.lastGuard
      lastNight = g.night
    }
    if (!moved) now = Math.max(now + 1, nextWake(g) ?? now + 1)
    tick(g, now, rng)
  }

  if (g.stage.k !== 'result') problems.push(`卡住：${steps} 步後停在 ${JSON.stringify(g.stage)}`)
  else if (!g.winReason) problems.push('結束時沒有原因')
  else if (
    checkWin(g.players, g.options, g.lovers) !== g.winner &&
    !JSON.stringify(g.winReason).includes('win.forced')
  ) {
    problems.push('勝負與規則判斷不一致')
  }
  if (g.lovers) {
    const [a, b] = g.lovers.map((id) => g.players.find((p) => p.id === id)!)
    if (a.alive !== b.alive) problems.push(`情侶沒有一起死亡：${a.id}/${b.id}`)
    const cupid = g.players.find((p) => p.role === 'cupid')
    const third = isWolf(a) !== isWolf(b) ? [a, b, ...(cupid ? [cupid] : [])] : []
    if (g.winner && g.winner !== 'lovers' && third.some((p) => p.alive))
      problems.push(`第三方還活著卻判${g.winner}勝`)
    if (g.winner === 'lovers' && g.players.some((p) => p.alive && !third.includes(p)))
      problems.push('第三方獲勝時還有其他陣營的人活著')
    if (isWolf(a) && isWolf(b) && cupid?.alive && g.winner === 'good')
      problems.push('雙狼情侶的丘比特還活著卻判好人勝')
  }
  if (witchUses.antidote > 1 || witchUses.poison > 1) problems.push('女巫的藥用了不只一次')
  g.players
    .filter((p) => !p.alive && p.cause === null)
    .forEach((p) => problems.push(`死因遺失：${p.id}`))
  if (g.players.some((p) => !(p.role in ROLES))) problems.push('出現未知角色')
  return { room, steps, problems }
}

const SEEDS = Number(process.env.SIM_SEEDS ?? 5)
const boards = Object.entries(BOARDS).flatMap(([n, list]) =>
  list.map((b) => [Number(n), b.id] as const),
)

describe.runIf(process.env.SIM_REPORT)('多局模擬報告', () => {
  it('彙整所有問題', () => {
    const seen = new Map<string, { count: number; example: string }>()
    const stages = new Map<string, number>()
    boards.forEach(([count, boardId]) => {
      for (let i = 1; i <= SEEDS; i++) {
        const seed = i * 104729 + count
        const { room, problems } = simulate(boardId, count, seed)
        const w = room.game?.winner ?? 'none'
        stages.set(w, (stages.get(w) ?? 0) + 1)
        new Set(problems.map((p) => p.replace(/\d+/g, '#'))).forEach((kind) => {
          const entry = seen.get(kind) ?? {
            count: 0,
            example: `${boardId} seed=${seed}：${problems.find((p) => p.replace(/\d+/g, '#') === kind)}`,
          }
          entry.count += 1
          seen.set(kind, entry)
        })
      }
    })
    const lines = [
      `共 ${boards.length * SEEDS} 局，勝方分布：${JSON.stringify(Object.fromEntries(stages))}`,
    ]
    ;[...seen]
      .sort((a, b) => b[1].count - a[1].count)
      .forEach(([kind, e]) => {
        lines.push(`${e.count} 局｜${kind}\n    例：${e.example}`)
      })
    process.stdout.write(lines.join('\n') + '\n')
  }, 0)
})

describe.skipIf(process.env.SIM_REPORT)('多局模擬', () => {
  it.each(boards)('%i 人 %s', (count, boardId) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const { problems } = simulate(boardId, count, seed * 7919 + count)
      expect(problems.slice(0, 5), `seed ${seed * 7919 + count}`).toEqual([])
    }
  })
})
