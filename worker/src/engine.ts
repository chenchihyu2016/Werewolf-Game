import type { GameOptions, Msg, MsgObj, Player, RoleKey, Winner } from '../../src/game/types'
import { ROLES, canDetonate, seerSeesWolf, wolfKillers } from '../../src/game/roles'
import { MIN_PLAYERS, countsTotal } from '../../src/game/presets'
import { buildNightSteps, type NightStepId } from '../../src/game/nightFlow'
import {
  emptyNightActions,
  resolveNightSeeds,
  type DeathSeed,
  type NightActions,
} from '../../src/game/resolve'
import { applyDeaths } from '../../src/game/deaths'
import { checkWin, forcedNightWin, winReason } from '../../src/game/win'
import { bearGrowls } from '../../src/game/bear'
import { dawnLine, nightScript } from '../../src/game/lines'
import { seatName, speechAnchor, speechOrder } from '../../src/game/speech'

export const OPEN_MS = 5000
export const ANNOUNCE_MS = 7000
export const ACT_MS = 60_000
export const SPEECH_MAX_MS = 180_000
export const DEAL_MS = 120_000
export const JITTER_MS = 8000

export type Rng = () => number

export type Stage =
  | { k: 'deal'; ready: number[] }
  | { k: 'night'; index: number; acted: boolean }
  | { k: 'dawn' }
  | { k: 'hunter'; id: number }
  | { k: 'lastWords'; id: number }
  | { k: 'speech'; order: number[]; index: number; pk: boolean }
  | {
      k: 'vote'
      candidates: number[]
      voters: number[]
      ballots: Record<number, number | null>
      pk: boolean
    }
  | { k: 'dusk' }
  | { k: 'result' }

export interface VoteRecord {
  day: number
  pk: boolean
  voters: number[]
  ballots: Record<number, number | null>
  out: number | null
}

export interface GameState {
  options: GameOptions
  players: Player[]
  night: number
  steps: NightStepId[]
  stage: Stage
  minUntil: number
  deadline: number | null
  actions: NightActions
  wolfPicks: Record<number, number | null>
  witchStock: { antidote: boolean; poison: boolean }
  lastGuard: number | null
  lovers: [number, number] | null
  charmed: number | null
  lastVotedOut: number | null
  anchor: number
  flow: 'dawn' | 'vote' | 'event'
  pendingHunters: number[]
  lastWords: number[]
  knightDueled: boolean
  secrets: Record<number, Msg[]>
  log: Msg[]
  votes: VoteRecord[]
  winner: Winner
  winReason: Msg
}

export type Action =
  | { t: 'ready' }
  | { t: 'lovers'; ids: number[] }
  | { t: 'guard'; target: number | null }
  | { t: 'wolf'; target: number | null }
  | { t: 'charm'; target: number | null }
  | { t: 'witch'; save: boolean; poison: number | null }
  | { t: 'seer'; target: number }
  | { t: 'shoot'; target: number | null }
  | { t: 'done' }
  | { t: 'vote'; target: number | null }
  | { t: 'detonate'; take: number | null }
  | { t: 'duel'; target: number }

const GOD_STEPS: NightStepId[] = ['guard', 'wolfBeauty', 'witch', 'seer', 'gravekeeper']

const isAwakeWolf = (p: Player) => ROLES[p.role].team === 'wolf' && ROLES[p.role].wakesAtNight
const isWolfTeam = (p: Player) => ROLES[p.role].team === 'wolf'

export function shuffle<T>(input: T[], rng: Rng): T[] {
  const arr = [...input]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const byId = (g: GameState, id: number | null) =>
  id === null ? undefined : g.players.find((p) => p.id === id)
const nameOf = (g: GameState, id: number | null): Msg => {
  const p = byId(g, id)
  return p ? seatName(p) : '—'
}
const alive = (g: GameState) => g.players.filter((p) => p.alive)
const isAliveId = (g: GameState, id: unknown) =>
  typeof id === 'number' && !!g.players.find((p) => p.id === id && p.alive)
const secret = (g: GameState, id: number, line: Msg) => {
  g.secrets[id] = [...(g.secrets[id] ?? []), line]
}

export function currentStep(g: GameState): NightStepId | null {
  return g.stage.k === 'night' ? g.steps[g.stage.index] : null
}

export function nightActors(g: GameState, step: NightStepId | null = currentStep(g)): Player[] {
  const living = alive(g)
  switch (step) {
    case 'cupid':
      return living.filter((p) => p.role === 'cupid')
    case 'guard':
      return living.filter((p) => p.role === 'guard')
    case 'wolf':
      return wolfKillers(g.players)
    case 'wolfBeauty':
      return living.filter((p) => p.role === 'wolfBeauty')
    case 'witch':
      return living.filter((p) => p.role === 'witch')
    case 'seer':
      return living.filter((p) => p.role === 'seer')
    default:
      return []
  }
}

export function witchCanSave(g: GameState, witchId: number): boolean {
  const victim = g.actions.wolfTarget
  if (!g.witchStock.antidote || victim === null) return false
  return !(g.options.witchSelfSaveFirstNightOnly && g.night > 1 && victim === witchId)
}

export function startGame(
  seats: { id: number; name: string }[],
  counts: Partial<Record<RoleKey, number>>,
  options: GameOptions,
  now: number,
  rng: Rng,
): GameState | MsgObj {
  if (seats.length < MIN_PLAYERS) return { k: 'err.minPlayers', p: { n: MIN_PLAYERS } }
  if (countsTotal(counts) !== seats.length) return { k: 'err.countMismatch' }
  const deck: RoleKey[] = []
  ;(Object.keys(counts) as RoleKey[]).forEach((role) => {
    if (!(role in ROLES)) return
    for (let i = 0; i < (counts[role] ?? 0); i++) deck.push(role)
  })
  if (deck.length !== seats.length) return { k: 'err.countMismatch' }
  const roles = shuffle(deck, rng)
  const players: Player[] = seats.map((s, i) => ({
    id: s.id,
    seat: i + 1,
    name: s.name,
    role: roles[i],
    alive: true,
    cause: null,
    deadOn: null,
    canVote: true,
    idiotRevealed: false,
  }))
  const g: GameState = {
    options,
    players,
    night: 0,
    steps: [],
    stage: { k: 'deal', ready: [] },
    minUntil: now,
    deadline: now + DEAL_MS,
    actions: emptyNightActions(),
    wolfPicks: {},
    witchStock: { antidote: true, poison: true },
    lastGuard: null,
    lovers: null,
    charmed: null,
    lastVotedOut: null,
    anchor: 0,
    flow: 'dawn',
    pendingHunters: [],
    lastWords: [],
    knightDueled: false,
    secrets: {},
    log: ['log.dealt'],
    votes: [],
    winner: null,
    winReason: '',
  }
  const wolves = players.filter(isAwakeWolf)
  wolves.forEach((w) => {
    const mates = wolves.filter((x) => x.id !== w.id).map((x) => x.name)
    secret(g, w.id, mates.length ? { k: 'secret.mates', p: { names: mates } } : 'secret.loneWolf')
  })
  players
    .filter((p) => p.role === 'hiddenWolf')
    .forEach((p) => secret(g, p.id, 'secret.hiddenWolf'))
  return g
}

function enter(g: GameState, stage: Stage, now: number, ms: number | null) {
  g.stage = stage
  g.minUntil = now
  g.deadline = ms === null ? null : now + ms
}

const limitMs = (seconds: number) => (seconds > 0 ? seconds * 1000 : null)

const speechMs = (g: GameState) =>
  g.options.speechMode === 'countdown' ? g.options.speechSeconds * 1000 : SPEECH_MAX_MS

function finish(g: GameState, w: Winner, reason: Msg, now: number) {
  g.winner = w
  g.winReason = reason
  g.log.push([{ k: 'log.gameOver', p: { side: `side.${w}` } }, reason])
  enter(g, { k: 'result' }, now, null)
}

function beginNight(g: GameState, now: number, rng: Rng) {
  const forced =
    g.night > 0 && forcedNightWin(g.players, g.options, g.lovers, g.witchStock, g.night + 1)
  if (forced) return finish(g, 'wolf', forced, now)
  g.night += 1
  g.actions = emptyNightActions()
  g.wolfPicks = {}
  g.steps = buildNightSteps(g.players, g.options, g.night)
  enterNightStep(g, 0, now, rng)
}

function enterNightStep(g: GameState, index: number, now: number, rng: Rng) {
  const step = g.steps[index]
  if (step === 'dawn') return resolveDawn(g, now, rng)
  g.log.push(nightScript(g.steps, index))
  const actors = nightActors(g, step)
  if (step === 'open') {
    enter(g, { k: 'night', index, acted: true }, now, OPEN_MS)
    g.minUntil = now + OPEN_MS
    return
  }
  const hollow = actors.length === 0
  const limit = limitMs(g.options.nightSeconds)
  enter(g, { k: 'night', index, acted: hollow }, now, limit)
  if (GOD_STEPS.includes(step) || (step === 'wolf' && hollow)) {
    g.minUntil = now + g.options.godMinSeconds * 1000 + Math.floor(rng() * JITTER_MS)
    g.deadline = limit === null ? null : g.minUntil + limit
  }
  if (step === 'gravekeeper') {
    g.stage = { k: 'night', index, acted: true }
    const keeper = alive(g).find((p) => p.role === 'gravekeeper')
    if (keeper) {
      const target = byId(g, g.lastVotedOut)
      secret(
        g,
        keeper.id,
        target
          ? {
              k: isWolfTeam(target) ? 'secret.graveWolf' : 'secret.graveGood',
              p: { n: g.night, name: target.name },
            }
          : { k: 'secret.graveNone', p: { n: g.night } },
      )
    }
  }
}

function majority(picks: Record<number, number | null>): number | null {
  const tally = new Map<number | null, number>()
  Object.values(picks).forEach((t) => tally.set(t, (tally.get(t) ?? 0) + 1))
  let best: number | null = null
  let top = 0
  let tied = false
  tally.forEach((n, t) => {
    if (n > top) [best, top, tied] = [t, n, false]
    else if (n === top) tied = true
  })
  return tied ? null : best
}

function finishNightStep(g: GameState, now: number, rng: Rng) {
  if (g.stage.k !== 'night') return
  const step = g.steps[g.stage.index]
  if (step === 'wolf' && !g.stage.acted) g.actions.wolfTarget = majority(g.wolfPicks)
  if (step === 'witch') {
    if (g.actions.witchSave) g.witchStock.antidote = false
    if (g.actions.witchPoison !== null) g.witchStock.poison = false
  }
  enterNightStep(g, g.stage.index + 1, now, rng)
}

const deathCtx = (g: GameState, label: MsgObj) => ({
  opts: g.options,
  dayLabel: label,
  lovers: g.lovers,
  charmed: g.charmed,
  wolfBeautyId: g.players.find((p) => p.role === 'wolfBeauty')?.id ?? null,
})

function resolveDawn(g: GameState, now: number, rng: Rng) {
  if (g.actions.charmTarget !== null) g.charmed = g.actions.charmTarget
  g.lastGuard = g.actions.guardTarget
  g.lastVotedOut = null
  const seeds = resolveNightSeeds(g.actions, g.options)
  const outcome = applyDeaths(g.players, seeds, deathCtx(g, { k: 'nightLabel', p: { n: g.night } }))
  g.pendingHunters = outcome.pending.map((a) => a.playerId)
  g.lastWords = g.night === 1 ? outcome.died.map((d) => d.id) : []
  g.flow = 'dawn'
  g.anchor = speechAnchor(g.players, outcome.died, rng())
  const bear = g.players.find((p) => p.role === 'bear')
  const growl = bear ? bearGrowls(g.players, bear.id, g.options) : null
  g.log.push(
    dawnLine(
      g.steps,
      outcome.died.map((d) => nameOf(g, d.id)),
      growl,
    ),
  )
  enter(g, { k: 'dawn' }, now, ANNOUNCE_MS)
}

function proceed(g: GameState, now: number) {
  const w = checkWin(g.players, g.options, g.lovers)
  if (w) return finish(g, w, winReason(g.players, g.options, w, g.lovers), now)
  const hunter = g.pendingHunters[0]
  if (hunter !== undefined) {
    g.log.push({ k: 'log.hunterAsk', p: { name: nameOf(g, hunter) } })
    return enter(g, { k: 'hunter', id: hunter }, now, ACT_MS)
  }
  const speaker = g.lastWords.shift()
  if (speaker !== undefined) {
    g.log.push({ k: 'log.lastWords', p: { name: nameOf(g, speaker) } })
    return enter(g, { k: 'lastWords', id: speaker }, now, speechMs(g))
  }
  if (g.flow === 'dawn') {
    const order = speechOrder(g.players, g.anchor).map((p) => p.id)
    g.log.push({ k: 'log.speechStart', p: { name: nameOf(g, order[0]) } })
    return enter(g, { k: 'speech', order, index: 0, pk: false }, now, speechMs(g))
  }
  enter(g, { k: 'dusk' }, now, ANNOUNCE_MS)
}

function alsoOut(g: GameState, died: DeathSeed[], announced: (number | null)[]): Msg {
  const extra = died.filter((d) => !announced.includes(d.id))
  return extra.length ? { k: 'log.alsoOut', p: { names: extra.map((d) => nameOf(g, d.id)) } } : ''
}

function kill(g: GameState, seeds: DeathSeed[]) {
  const outcome = applyDeaths(g.players, seeds, deathCtx(g, { k: 'dayLabel', p: { n: g.night } }))
  g.pendingHunters = [...g.pendingHunters, ...outcome.pending.map((a) => a.playerId)]
  return outcome
}

function startVote(g: GameState, now: number, candidates: number[], pk: boolean) {
  const voters = alive(g)
    .filter((p) => p.canVote && !(pk && candidates.includes(p.id)))
    .map((p) => p.id)
  g.log.push(pk ? 'log.pkVote' : 'log.vote')
  enter(g, { k: 'vote', candidates, voters, ballots: {}, pk }, now, limitMs(g.options.voteSeconds))
}

function tally(g: GameState, now: number) {
  if (g.stage.k !== 'vote') return
  const { ballots, pk } = g.stage
  const counts = new Map<number, number>()
  Object.values(ballots).forEach((t) => {
    if (t !== null) counts.set(t, (counts.get(t) ?? 0) + 1)
  })
  const top = Math.max(0, ...counts.values())
  const leaders = [...counts.entries()].filter(([, n]) => n === top && top > 0).map(([id]) => id)
  const record: VoteRecord = {
    day: g.night,
    pk,
    voters: [...g.stage.voters],
    ballots: { ...ballots },
    out: null,
  }
  g.votes.push(record)
  g.flow = 'vote'
  g.lastWords = []
  g.lastVotedOut = null

  if (leaders.length === 0) {
    g.log.push(pk ? 'log.pkAllAbstain' : 'log.allAbstain')
    return enter(g, { k: 'dusk' }, now, ANNOUNCE_MS)
  }
  if (leaders.length > 1) {
    const order = g.players.filter((p) => leaders.includes(p.id)).map((p) => p.id)
    if (pk) {
      g.log.push('log.tieAgain')
      return enter(g, { k: 'dusk' }, now, ANNOUNCE_MS)
    }
    g.log.push({
      k: 'log.tie',
      p: { names: order.map((id) => nameOf(g, id)), name: nameOf(g, order[0]) },
    })
    return enter(g, { k: 'speech', order, index: 0, pk: true }, now, speechMs(g))
  }

  const target = leaders[0]
  record.out = target
  const outcome = kill(g, [{ id: target, cause: 'vote' }])
  if (outcome.idiotRevealed.length) {
    g.log.push({ k: 'log.idiot', p: { name: nameOf(g, target) } })
    return enter(g, { k: 'dusk' }, now, ANNOUNCE_MS)
  }
  g.lastVotedOut = target
  g.lastWords = [target]
  g.log.push([
    { k: 'log.votedOut', p: { name: nameOf(g, target) } },
    alsoOut(g, outcome.died, [target]),
  ])
  proceed(g, now)
}

function advance(g: GameState, now: number, rng: Rng) {
  const s = g.stage
  switch (s.k) {
    case 'deal':
      return beginNight(g, now, rng)
    case 'night':
      return finishNightStep(g, now, rng)
    case 'dawn':
      return proceed(g, now)
    case 'hunter':
      return shoot(g, s.id, null, now)
    case 'lastWords':
      return proceed(g, now)
    case 'speech': {
      if (s.index + 1 < s.order.length) {
        g.log.push({ k: 'log.speak', p: { name: nameOf(g, s.order[s.index + 1]) } })
        return enter(g, { ...s, index: s.index + 1 }, now, speechMs(g))
      }
      return startVote(g, now, s.pk ? s.order : alive(g).map((p) => p.id), s.pk)
    }
    case 'vote':
      return tally(g, now)
    case 'dusk':
      return beginNight(g, now, rng)
  }
}

function stageDone(g: GameState): boolean {
  const s = g.stage
  if (s.k === 'deal') return g.players.every((p) => s.ready.includes(p.id))
  if (s.k === 'night') return s.acted
  if (s.k === 'vote') return s.voters.every((id) => id in s.ballots)
  return false
}

export function tick(g: GameState, now: number, rng: Rng): boolean {
  let changed = false
  for (let guard = 0; guard < 100 && g.stage.k !== 'result'; guard++) {
    const due = g.deadline !== null && now >= g.deadline
    if (!due && !(stageDone(g) && now >= g.minUntil)) break
    advance(g, now, rng)
    changed = true
  }
  return changed
}

export function nextWake(g: GameState): number | null {
  if (g.stage.k === 'result') return null
  if (stageDone(g)) return g.minUntil
  return g.deadline
}

export function forceSkip(g: GameState, now: number, rng: Rng) {
  if (g.stage.k === 'result') return
  g.deadline = now
  g.minUntil = now
  tick(g, now, rng)
}

function shoot(g: GameState, hunter: number, target: number | null, now: number) {
  g.pendingHunters = g.pendingHunters.filter((id) => id !== hunter)
  if (target !== null) {
    const outcome = kill(g, [{ id: target, cause: 'hunter' }])
    if (g.flow !== 'event') g.lastWords = [...g.lastWords, target]
    g.log.push([
      { k: 'log.shot', p: { name: nameOf(g, hunter), target: nameOf(g, target) } },
      alsoOut(g, outcome.died, [target]),
    ])
  }
  proceed(g, now)
}

export function act(g: GameState, you: number, a: Action, now: number, rng: Rng): MsgObj | null {
  const me = byId(g, you)
  if (!me) return { k: 'err.notInGame' }
  const s = g.stage
  const step = currentStep(g)
  const amActor = nightActors(g).some((p) => p.id === you)

  switch (a.t) {
    case 'ready':
      if (s.k !== 'deal') return { k: 'err.notDeal' }
      if (!s.ready.includes(you)) s.ready.push(you)
      break

    case 'lovers': {
      if (step !== 'cupid' || !amActor || s.k !== 'night' || s.acted) return { k: 'err.noLovers' }
      const [x, y] = Array.isArray(a.ids) ? a.ids : []
      if (x === y || !isAliveId(g, x) || !isAliveId(g, y)) return { k: 'err.twoAlive' }
      g.lovers = [x, y]
      s.acted = true
      secret(g, you, { k: 'secret.cupid', p: { a: nameOf(g, x), b: nameOf(g, y) } })
      secret(g, x, { k: 'secret.lover', p: { name: nameOf(g, y) } })
      secret(g, y, { k: 'secret.lover', p: { name: nameOf(g, x) } })
      break
    }

    case 'guard':
      if (step !== 'guard' || !amActor || s.k !== 'night' || s.acted) return { k: 'err.noGuard' }
      if (a.target !== null && !isAliveId(g, a.target)) return { k: 'err.guardAlive' }
      if (a.target !== null && a.target === g.lastGuard) return { k: 'err.guardRepeat' }
      g.actions.guardTarget = a.target
      s.acted = true
      break

    case 'wolf': {
      if (step !== 'wolf' || !amActor || s.k !== 'night' || s.acted) return { k: 'err.noKill' }
      if (a.target !== null && !isAliveId(g, a.target)) return { k: 'err.killAlive' }
      g.wolfPicks[you] = a.target
      const picks = nightActors(g).map((p) => g.wolfPicks[p.id])
      if (picks.every((t) => t !== undefined && t === picks[0])) {
        g.actions.wolfTarget = picks[0] ?? null
        s.acted = true
      }
      break
    }

    case 'charm':
      if (step !== 'wolfBeauty' || !amActor || s.k !== 'night' || s.acted)
        return { k: 'err.noCharm' }
      if (a.target !== null && !isAliveId(g, a.target)) return { k: 'err.charmAlive' }
      g.actions.charmTarget = a.target
      s.acted = true
      break

    case 'witch': {
      if (step !== 'witch' || !amActor || s.k !== 'night' || s.acted) return { k: 'err.noWitch' }
      const save = a.save === true
      if (save && !witchCanSave(g, you)) return { k: 'err.noAntidote' }
      if (a.poison !== null) {
        if (!g.witchStock.poison) return { k: 'err.poisonUsed' }
        if (save && g.options.witchNoDoubleSameNight) return { k: 'err.noDouble' }
        if (!isAliveId(g, a.poison)) return { k: 'err.poisonAlive' }
      }
      g.actions.witchSave = save
      g.actions.witchPoison = a.poison
      s.acted = true
      break
    }

    case 'seer': {
      if (step !== 'seer' || !amActor || s.k !== 'night' || s.acted) return { k: 'err.noSeer' }
      const target = byId(g, a.target)
      if (!target?.alive || target.id === you) return { k: 'err.seerAlive' }
      g.actions.seerTarget = target.id
      s.acted = true
      const wolf = seerSeesWolf(g.players, target)
      secret(g, you, {
        k: wolf ? 'secret.seerWolf' : 'secret.seerGood',
        p: { n: g.night, name: target.name },
      })
      break
    }

    case 'shoot':
      if (s.k !== 'hunter' || s.id !== you) return { k: 'err.noShoot' }
      if (a.target !== null && !isAliveId(g, a.target)) return { k: 'err.shootAlive' }
      shoot(g, you, a.target, now)
      break

    case 'done':
      if (s.k === 'lastWords' && s.id === you) proceed(g, now)
      else if (s.k === 'speech' && s.order[s.index] === you) advance(g, now, rng)
      else return { k: 'err.notYourTurn' }
      break

    case 'vote':
      if (s.k !== 'vote' || !s.voters.includes(you)) return { k: 'err.noVote' }
      if (a.target !== null && !s.candidates.includes(a.target)) return { k: 'err.voteCandidate' }
      s.ballots[you] = a.target
      break

    case 'detonate': {
      if ((s.k !== 'speech' && s.k !== 'vote') || !me.alive || !canDetonate(me))
        return { k: 'err.noDetonate' }
      const take = me.role === 'whiteWolfKing' ? a.take : null
      if (take !== null && (take === you || !isAliveId(g, take))) return { k: 'err.takeOther' }
      g.flow = 'event'
      g.lastWords = []
      const seeds: DeathSeed[] = [{ id: you, cause: 'whiteWolfKing' }]
      if (take !== null) seeds.push({ id: take, cause: 'whiteWolfKing' })
      const outcome = kill(g, seeds)
      g.log.push(
        take === null
          ? [{ k: 'log.detonate', p: { name: seatName(me) } }, alsoOut(g, outcome.died, [you])]
          : [
              { k: 'log.detonateTake', p: { name: seatName(me), target: nameOf(g, take) } },
              alsoOut(g, outcome.died, [you, take]),
            ],
      )
      proceed(g, now)
      break
    }

    case 'duel': {
      if ((s.k !== 'speech' && s.k !== 'vote') || !me.alive || me.role !== 'knight') {
        return { k: 'err.noDuel' }
      }
      if (g.knightDueled) return { k: 'err.duelOnce' }
      const target = byId(g, a.target)
      if (!target?.alive || target.id === you) return { k: 'err.duelOther' }
      g.knightDueled = true
      g.flow = 'event'
      g.lastWords = []
      const wolf = isWolfTeam(target)
      const loser = wolf ? target.id : you
      const outcome = kill(g, [{ id: loser, cause: 'knight' }])
      g.log.push([
        wolf
          ? { k: 'log.duelWin', p: { target: seatName(target) } }
          : { k: 'log.duelLose', p: { target: seatName(target), name: seatName(me) } },
        alsoOut(g, outcome.died, [loser]),
      ])
      proceed(g, now)
      break
    }

    default:
      return { k: 'err.unknown' }
  }
  tick(g, now, rng)
  return null
}

export type Prompt =
  | { k: 'ready'; done: boolean }
  | { k: 'lovers'; options: number[] }
  | { k: 'guard'; options: number[]; blocked: number | null }
  | { k: 'wolf'; options: number[]; picks: Record<number, number | null> }
  | { k: 'charm'; options: number[]; current: number | null }
  | {
      k: 'witch'
      victim: number | null
      canSave: boolean
      canPoison: boolean
      noDouble: boolean
      options: number[]
    }
  | { k: 'seer'; options: number[] }
  | { k: 'shoot'; options: number[] }
  | { k: 'speak'; lastWords: boolean }
  | { k: 'vote'; options: number[]; chosen: number | null | undefined }

export interface DayEvents {
  detonate: { take: number[] | null } | null
  duel: number[] | null
}

export interface PlayerView {
  id: number
  seat: number
  name: string
  alive: boolean
  canVote: boolean
  idiotRevealed: boolean
  role: RoleKey | null
}

export interface StageView {
  k: Stage['k']
  step: NightStepId | null
  speaker: number | null
  order: number[]
  pk: boolean
  candidates: number[]
  voted: number
  voters: number
}

export interface GameView {
  night: number
  stage: StageView
  deadline: number | null
  players: PlayerView[]
  log: Msg[]
  votes: VoteRecord[]
  me: { role: RoleKey; alive: boolean; secrets: Msg[] }
  prompt: Prompt | null
  acted: boolean
  events: DayEvents
  winner: Winner
  winReason: Msg
  observer: boolean
  watch: {
    step: NightStepId | null
    actions: NightActions
    wolfPicks: Record<number, number | null>
    lovers: [number, number] | null
    charmed: number | null
    witchStock: { antidote: boolean; poison: boolean }
  } | null
}

export function isObserver(g: GameState, you: number): boolean {
  const me = byId(g, you)
  if (!me || me.alive || g.pendingHunters.includes(you) || g.lastWords.includes(you)) return false
  const s = g.stage
  return !((s.k === 'hunter' || s.k === 'lastWords') && s.id === you)
}

function promptFor(g: GameState, me: Player): Prompt | null {
  const s = g.stage
  const others = alive(g)
    .filter((p) => p.id !== me.id)
    .map((p) => p.id)
  const everyone = alive(g).map((p) => p.id)
  if (s.k === 'deal') return { k: 'ready', done: s.ready.includes(me.id) }
  if (s.k === 'hunter' && s.id === me.id) return { k: 'shoot', options: everyone }
  if (s.k === 'lastWords' && s.id === me.id) return { k: 'speak', lastWords: true }
  if (s.k === 'speech' && s.order[s.index] === me.id) return { k: 'speak', lastWords: false }
  if (s.k === 'vote' && s.voters.includes(me.id)) {
    return { k: 'vote', options: s.candidates, chosen: s.ballots[me.id] }
  }
  if (s.k !== 'night' || !nightActors(g).some((p) => p.id === me.id)) return null
  switch (currentStep(g)) {
    case 'cupid':
      return { k: 'lovers', options: everyone }
    case 'guard':
      return { k: 'guard', options: everyone, blocked: g.lastGuard }
    case 'wolf':
      return { k: 'wolf', options: everyone, picks: { ...g.wolfPicks } }
    case 'wolfBeauty':
      return { k: 'charm', options: everyone, current: g.charmed }
    case 'witch': {
      const canSave = witchCanSave(g, me.id)
      return {
        k: 'witch',
        victim: g.witchStock.antidote ? g.actions.wolfTarget : null,
        canSave,
        canPoison: g.witchStock.poison,
        noDouble: g.options.witchNoDoubleSameNight,
        options: everyone,
      }
    }
    case 'seer':
      return { k: 'seer', options: others }
    default:
      return null
  }
}

export function gameView(g: GameState, you: number): GameView | null {
  const me = byId(g, you)
  if (!me) return null
  const s = g.stage
  const observer = isObserver(g, you)
  const reveal = s.k === 'result' || observer
  const talking = (s.k === 'speech' || s.k === 'vote') && me.alive
  const others = alive(g)
    .filter((p) => p.id !== me.id)
    .map((p) => p.id)
  return {
    night: g.night,
    stage: {
      k: s.k,
      step: currentStep(g),
      speaker:
        s.k === 'speech' ? s.order[s.index] : s.k === 'lastWords' || s.k === 'hunter' ? s.id : null,
      order: s.k === 'speech' ? s.order : [],
      pk: (s.k === 'speech' || s.k === 'vote') && s.pk,
      candidates: s.k === 'vote' ? s.candidates : [],
      voted: s.k === 'vote' ? Object.keys(s.ballots).length : 0,
      voters: s.k === 'vote' ? s.voters.length : 0,
    },
    deadline: g.deadline,
    players: g.players.map((p) => ({
      id: p.id,
      seat: p.seat,
      name: p.name,
      alive: p.alive,
      canVote: p.canVote,
      idiotRevealed: p.idiotRevealed,
      role: reveal || p.id === you ? p.role : null,
    })),
    log: g.log,
    votes: g.votes,
    me: { role: me.role, alive: me.alive, secrets: g.secrets[you] ?? [] },
    prompt: me.alive || s.k === 'hunter' || s.k === 'lastWords' ? promptFor(g, me) : null,
    acted: s.k === 'night' && s.acted && nightActors(g).some((p) => p.id === you),
    events: {
      detonate:
        talking && canDetonate(me) ? { take: me.role === 'whiteWolfKing' ? others : null } : null,
      duel: talking && me.role === 'knight' && !g.knightDueled ? others : null,
    },
    winner: g.winner,
    winReason: g.winReason,
    observer,
    watch:
      observer && s.k !== 'result'
        ? {
            step: currentStep(g),
            actions: g.actions,
            wolfPicks: g.wolfPicks,
            lovers: g.lovers,
            charmed: g.charmed,
            witchStock: g.witchStock,
          }
        : null,
  }
}
