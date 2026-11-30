import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import type { GameOptions, Msg, MsgObj, Player, RoleKey, Winner } from '../game/types'
import { DEFAULT_OPTIONS } from '../game/types'
import { BOARDS, countsTotal } from '../game/presets'
import { ROLES, canDetonate } from '../game/roles'
import { buildNightSteps, type NightStepId } from '../game/nightFlow'
import {
  emptyNightActions,
  resolveNightSeeds,
  type DeathSeed,
  type NightActions,
} from '../game/resolve'
import { applyDeaths } from '../game/deaths'
import { checkWin, forcedNightWin, winReason } from '../game/win'
import { bearGrowls } from '../game/bear'
import { dawnLine as dawnLineOf, nightScript } from '../game/lines'
import { seatName, speechAnchor as anchorSpeech, speechOrder as orderSpeech } from '../game/speech'
import { t } from '../i18n'

const SESSION_KEY = 'werewolf-judge:session'

export type Phase = 'setup' | 'deal' | 'night' | 'day' | 'result'
export type DayStep = 'reveal' | 'idiot' | 'dusk' | 'hunter' | 'speech' | 'vote'

const defaultNames = (n: number) =>
  Array.from({ length: n }, (_, i) => t('defaultName', { n: i + 1 }))

function shuffle<T>(input: T[]): T[] {
  const arr = [...input]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export const useGameStore = defineStore('game', () => {
  const playerCount = ref(9)
  const boardId = ref(BOARDS[9][0].id)
  const counts = ref<Partial<Record<RoleKey, number>>>({ ...BOARDS[9][0].counts })
  const names = ref<string[]>(defaultNames(9))
  const options = ref<GameOptions>({ ...DEFAULT_OPTIONS })

  const phase = ref<Phase>('setup')
  const players = ref<Player[]>([])
  const round = ref(1)
  const night = ref(0)
  const dealIndex = ref(0)

  const nightSteps = ref<NightStepId[]>([])
  const nightStepIndex = ref(0)
  const nightActions = ref<NightActions>(emptyNightActions())
  const witchStock = ref({ antidote: true, poison: true })
  const lastGuard = ref<number | null>(null)
  const lovers = ref<[number, number] | null>(null)
  const charmed = ref<number | null>(null)
  const seerRevealed = ref(false)

  const dayStep = ref<DayStep>('reveal')
  const dayDeaths = ref<DeathSeed[]>([])
  const idiotRevealedToday = ref<number[]>([])
  const pendingHunters = ref<number[]>([])
  const pendingHunter = computed(() => pendingHunters.value[0] ?? null)
  const hunterFromVote = ref(false)
  const bearGrowl = ref<boolean | null>(null)
  const speechIndex = ref(0)
  const speechAnchor = ref(0)
  const voteTarget = ref<number | null>(null)
  const voteChosen = ref(false)
  const lastVotedOut = ref<number | null>(null)
  const duskLine = shallowRef<Msg>('')

  const winner = ref<Winner>(null)
  const winReasonText = shallowRef<Msg>('')
  const mvpPick = ref<number | null>(null)
  const mvpTag = ref<string | null>(null)

  const history = ref<string[]>([])

  type Snapshot = Record<string, unknown>

  function serialize(): string {
    const snap: Snapshot = {
      playerCount: playerCount.value,
      boardId: boardId.value,
      counts: counts.value,
      names: names.value,
      options: options.value,
      phase: phase.value,
      players: players.value,
      round: round.value,
      night: night.value,
      dealIndex: dealIndex.value,
      nightSteps: nightSteps.value,
      nightStepIndex: nightStepIndex.value,
      nightActions: nightActions.value,
      witchStock: witchStock.value,
      lastGuard: lastGuard.value,
      lovers: lovers.value,
      charmed: charmed.value,
      seerRevealed: seerRevealed.value,
      dayStep: dayStep.value,
      dayDeaths: dayDeaths.value,
      idiotRevealedToday: idiotRevealedToday.value,
      pendingHunters: pendingHunters.value,
      hunterFromVote: hunterFromVote.value,
      bearGrowl: bearGrowl.value,
      speechIndex: speechIndex.value,
      speechAnchor: speechAnchor.value,
      voteTarget: voteTarget.value,
      voteChosen: voteChosen.value,
      lastVotedOut: lastVotedOut.value,
      duskLine: duskLine.value,
      winner: winner.value,
      winReasonText: winReasonText.value,
      mvpPick: mvpPick.value,
      mvpTag: mvpTag.value,
    }
    return JSON.stringify(snap)
  }

  function deserialize(raw: string) {
    const s = JSON.parse(raw) as Record<string, never>
    playerCount.value = s.playerCount
    boardId.value = s.boardId
    counts.value = s.counts
    names.value = s.names
    // older saves predate newer option keys, so fill the gaps from defaults
    options.value = { ...DEFAULT_OPTIONS, ...(s.options as Partial<GameOptions>) }
    phase.value = s.phase
    players.value = s.players
    round.value = s.round
    night.value = s.night
    dealIndex.value = s.dealIndex
    nightSteps.value = s.nightSteps
    nightStepIndex.value = s.nightStepIndex
    nightActions.value = s.nightActions
    witchStock.value = s.witchStock
    lastGuard.value = s.lastGuard
    lovers.value = s.lovers
    charmed.value = s.charmed
    seerRevealed.value = s.seerRevealed
    dayStep.value = s.dayStep
    dayDeaths.value = s.dayDeaths
    idiotRevealedToday.value = s.idiotRevealedToday
    pendingHunters.value = s.pendingHunters ?? []
    hunterFromVote.value = s.hunterFromVote
    bearGrowl.value = s.bearGrowl
    speechIndex.value = s.speechIndex
    speechAnchor.value = s.speechAnchor ?? 0
    voteTarget.value = s.voteTarget
    voteChosen.value = s.voteChosen
    lastVotedOut.value = s.lastVotedOut ?? null
    duskLine.value = s.duskLine ?? ''
    winner.value = s.winner
    winReasonText.value = s.winReasonText ?? ''
    mvpPick.value = s.mvpPick
    mvpTag.value = s.mvpTag
  }

  function persist() {
    try {
      sessionStorage.setItem(SESSION_KEY, serialize())
    } catch {}
  }

  function restore(): boolean {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY)
      if (!raw) return false
      deserialize(raw)
      return phase.value !== 'setup'
    } catch {
      return false
    }
  }

  // Settings change outside any game action (setup screen, names typed via v-model, the volume
  // sliders mid-game), so without this a reload restored whatever the last action had saved
  watch([options, names, counts, playerCount, boardId], persist, { deep: true })

  function snapshot() {
    history.value = [...history.value.slice(-59), serialize()]
  }

  function undo() {
    const prev = history.value[history.value.length - 1]
    if (!prev) return
    history.value = history.value.slice(0, -1)
    deserialize(prev)
    persist()
  }

  const canUndo = computed(() => history.value.length > 0)

  const alivePlayers = computed(() => players.value.filter((p) => p.alive))
  const speechOrder = computed(() => orderSpeech(players.value, speechAnchor.value))
  const boardsForCount = computed(() => BOARDS[playerCount.value] ?? [])
  const total = computed(() => countsTotal(counts.value))
  const boardValid = computed(() => total.value === playerCount.value)
  const currentStep = computed<NightStepId>(() => nightSteps.value[nightStepIndex.value] ?? 'open')
  const currentScript = computed(() => nightScript(nightSteps.value, nightStepIndex.value))
  const byId = (id: number | null) =>
    id === null ? null : (players.value.find((p) => p.id === id) ?? null)
  const nameOf = (id: number | null): Msg => {
    const p = byId(id)
    return p ? seatName(p) : '—'
  }
  const roleExists = (role: RoleKey) => players.value.some((p) => p.role === role)
  const roleAlive = (role: RoleKey) => players.value.some((p) => p.role === role && p.alive)
  const stepIsHollow = (role: RoleKey) => roleExists(role) && !roleAlive(role)
  // a duel always kills exactly one side with cause 'knight', so this doubles as the once-per-game flag
  const knightDueled = computed(() => players.value.some((p) => p.cause === 'knight'))

  function setPlayerCount(n: number) {
    const old = [...names.value]
    playerCount.value = n
    const board = BOARDS[n][0]
    boardId.value = board.id
    counts.value = { ...board.counts }
    names.value = defaultNames(n).map((fallback, i) => old[i] ?? fallback)
  }

  function applyBoard(id: string) {
    const board = boardsForCount.value.find((b) => b.id === id)
    if (!board) return
    boardId.value = id
    counts.value = { ...board.counts }
  }

  function adjustRole(role: RoleKey, delta: number) {
    const next = Math.max(0, (counts.value[role] ?? 0) + delta)
    counts.value = { ...counts.value, [role]: next }
    boardId.value = 'custom'
  }

  function setNames(list: string[]) {
    names.value = list
  }

  function setOption<K extends keyof GameOptions>(key: K, value: GameOptions[K]) {
    options.value = { ...options.value, [key]: value }
  }

  function startGame() {
    const deck: RoleKey[] = []
    ;(Object.keys(counts.value) as RoleKey[]).forEach((role) => {
      for (let i = 0; i < (counts.value[role] ?? 0); i++) deck.push(role)
    })
    const shuffled = shuffle(deck)

    players.value = names.value.slice(0, playerCount.value).map((name, i) => ({
      id: i + 1,
      seat: i + 1,
      name: name.trim() || t('defaultName', { n: i + 1 }),
      role: shuffled[i],
      alive: true,
      cause: null,
      deadOn: null,
      canVote: true,
      idiotRevealed: false,
    }))

    witchStock.value = { antidote: true, poison: true }
    lastGuard.value = null
    lovers.value = null
    charmed.value = null
    lastVotedOut.value = null
    night.value = 0
    dealIndex.value = 0
    winner.value = null
    winReasonText.value = ''
    mvpPick.value = null
    mvpTag.value = null
    history.value = []
    phase.value = 'deal'
    persist()
  }

  function dealNext() {
    if (dealIndex.value < players.value.length - 1) {
      dealIndex.value += 1
      persist()
    } else {
      beginNight()
    }
  }

  function beginNight() {
    const forced =
      night.value > 0 &&
      forcedNightWin(players.value, options.value, lovers.value, witchStock.value, night.value + 1)
    if (forced) {
      winner.value = 'wolf'
      winReasonText.value = forced
      phase.value = 'result'
      persist()
      return
    }
    night.value += 1
    nightActions.value = emptyNightActions()
    nightSteps.value = buildNightSteps(players.value, options.value, night.value)
    nightStepIndex.value = 0
    seerRevealed.value = false
    phase.value = 'night'
    persist()
  }

  function setAction<K extends keyof NightActions>(key: K, value: NightActions[K]) {
    nightActions.value = { ...nightActions.value, [key]: value }
    if (key === 'witchSave' && value === true && options.value.witchNoDoubleSameNight) {
      nightActions.value = { ...nightActions.value, witchPoison: null }
    }
    if (key === 'seerTarget') seerRevealed.value = true
    persist()
  }

  function setLovers(a: number, b: number) {
    lovers.value = a === b ? null : [a, b]
    persist()
  }

  function advanceNight() {
    snapshot()
    if (currentStep.value === 'witch') {
      if (nightActions.value.witchSave) witchStock.value.antidote = false
      if (nightActions.value.witchPoison !== null) witchStock.value.poison = false
    }
    if (nightStepIndex.value >= nightSteps.value.length - 1) return
    nightStepIndex.value += 1
    if (currentStep.value === 'dawn') {
      resolveDawn()
      return
    }
    persist()
  }

  function resolveDawn() {
    if (nightActions.value.charmTarget !== null) charmed.value = nightActions.value.charmTarget
    // an empty guard night frees last night's target again, so this must also record null
    lastGuard.value = nightActions.value.guardTarget
    // the gravekeeper only learns about today's vote; a day without one must not replay an older vote
    lastVotedOut.value = null

    const seeds = resolveNightSeeds(nightActions.value, options.value)
    const outcome = applyDeaths(
      players.value,
      seeds,
      deathCtx({ k: 'nightLabel', p: { n: night.value } }),
    )

    dayDeaths.value = outcome.died
    idiotRevealedToday.value = outcome.idiotRevealed
    pendingHunters.value = outcome.pending.map((a) => a.playerId)
    hunterFromVote.value = false
    speechAnchor.value = anchorSpeech(players.value, outcome.died, Math.random())

    const bear = players.value.find((p) => p.role === 'bear')
    bearGrowl.value = bear ? bearGrowls(players.value, bear.id, options.value) : null

    dayStep.value = 'reveal'
    speechIndex.value = 0
    voteTarget.value = null
    voteChosen.value = false
    phase.value = 'day'
    persist()
  }

  const dawnLine = computed(() =>
    dawnLineOf(
      nightSteps.value,
      dayDeaths.value.map((d) => nameOf(d.id)),
      bearGrowl.value,
    ),
  )

  function settleOrContinue(afterVote: boolean): boolean {
    const w = checkWin(players.value, options.value, lovers.value)
    if (w) {
      winner.value = w
      winReasonText.value = winReason(players.value, options.value, w, lovers.value)
      phase.value = 'result'
      persist()
      return true
    }
    if (pendingHunters.value.length > 0) {
      hunterFromVote.value = afterVote
      dayStep.value = 'hunter'
      persist()
      return true
    }
    return false
  }

  function afterReveal() {
    snapshot()
    if (settleOrContinue(false)) return
    dayStep.value = 'speech'
    speechIndex.value = 0
    persist()
  }

  // Day actions return everyone who died, chain deaths included, so the judge can announce them
  function hunterShoot(targetId: number | null): number[] {
    snapshot()
    const fromVote = hunterFromVote.value
    pendingHunters.value = pendingHunters.value.slice(1)
    let died: number[] = []
    if (targetId !== null) {
      const outcome = applyDeaths(players.value, [{ id: targetId, cause: 'hunter' }], {
        opts: options.value,
        dayLabel: { k: 'dayLabel', p: { n: night.value } },
        lovers: lovers.value,
        charmed: charmed.value,
        wolfBeautyId: players.value.find((p) => p.role === 'wolfBeauty')?.id ?? null,
      })
      dayDeaths.value = [...dayDeaths.value, ...outcome.died]
      pendingHunters.value = [...pendingHunters.value, ...outcome.pending.map((a) => a.playerId)]
      died = outcome.died.map((d) => d.id)
    }
    if (settleOrContinue(fromVote)) return died
    if (fromVote) {
      // a shot gets announced, so it needs the dusk pause; not shooting announces nothing
      if (targetId === null) beginNight()
      else {
        dayStep.value = 'dusk'
        persist()
      }
      return died
    }
    dayStep.value = 'speech'
    persist()
    return died
  }

  function nextSpeaker(): boolean {
    if (speechIndex.value < alivePlayers.value.length - 1) {
      speechIndex.value += 1
      persist()
      return true
    }
    toVote()
    return false
  }

  function toVote() {
    snapshot()
    dayStep.value = 'vote'
    voteTarget.value = null
    voteChosen.value = false
    persist()
  }

  function chooseVote(id: number | null) {
    voteTarget.value = id
    voteChosen.value = true
    persist()
  }

  function castVote(): number[] {
    snapshot()
    let died: number[] = []
    if (voteTarget.value !== null) {
      const outcome = applyDeaths(players.value, [{ id: voteTarget.value, cause: 'vote' }], {
        opts: options.value,
        dayLabel: { k: 'dayLabel', p: { n: night.value } },
        lovers: lovers.value,
        charmed: charmed.value,
        wolfBeautyId: players.value.find((p) => p.role === 'wolfBeauty')?.id ?? null,
      })
      idiotRevealedToday.value = outcome.idiotRevealed
      pendingHunters.value = outcome.pending.map((a) => a.playerId)
      lastVotedOut.value = outcome.died.length > 0 ? voteTarget.value : null
      died = outcome.died.map((d) => d.id)
      if (outcome.idiotRevealed.length > 0) {
        dayStep.value = 'idiot'
        persist()
        return died
      }
    } else {
      lastVotedOut.value = null
      idiotRevealedToday.value = []
    }
    if (!settleOrContinue(true)) {
      dayStep.value = 'dusk'
      persist()
    }
    return died
  }

  function afterIdiotReveal() {
    snapshot()
    beginNight()
  }

  function detonate(selfId: number, takeId: number | null): number[] {
    const self = byId(selfId)
    if (!self || !canDetonate(self)) return []
    snapshot()
    const seeds = [{ id: selfId, cause: 'whiteWolfKing' as const }]
    if (self.role === 'whiteWolfKing' && takeId !== null) {
      seeds.push({ id: takeId, cause: 'whiteWolfKing' as const })
    }
    const outcome = applyDeaths(
      players.value,
      seeds,
      deathCtx({ k: 'dayLabel', p: { n: night.value } }),
    )
    dayDeaths.value = [...dayDeaths.value, ...outcome.died]
    pendingHunters.value = [...pendingHunters.value, ...outcome.pending.map((a) => a.playerId)]
    if (!settleOrContinue(true)) {
      dayStep.value = 'dusk'
      persist()
    }
    return outcome.died.map((d) => d.id)
  }

  function knightDuel(targetId: number): number[] {
    const knight = players.value.find((p) => p.role === 'knight' && p.alive)
    const target = byId(targetId)
    if (!knight || !target || knightDueled.value) return []
    snapshot()
    const loser = ROLES[target.role].team === 'wolf' ? target.id : knight.id
    const outcome = applyDeaths(
      players.value,
      [{ id: loser, cause: 'knight' }],
      deathCtx({ k: 'dayLabel', p: { n: night.value } }),
    )
    dayDeaths.value = [...dayDeaths.value, ...outcome.died]
    pendingHunters.value = [...pendingHunters.value, ...outcome.pending.map((a) => a.playerId)]
    if (!settleOrContinue(true)) {
      dayStep.value = 'dusk'
      persist()
    }
    return outcome.died.map((d) => d.id)
  }

  // Day-ending announcements stop on 'dusk' instead of going straight to night: on iPhone a line
  // was never heard when night (and its music) started at the same moment it was spoken.
  function setDuskLine(line: Msg) {
    duskLine.value = line
    persist()
  }

  function endDusk() {
    snapshot()
    beginNight()
  }

  function setMvp(id: number) {
    mvpPick.value = id
    persist()
  }
  function setMvpTag(tag: string | null) {
    mvpTag.value = mvpTag.value === tag ? null : tag
    persist()
  }

  function backToSetup(nextRound = false) {
    if (nextRound) round.value += 1
    phase.value = 'setup'
    players.value = []
    night.value = 0
    dayDeaths.value = []
    idiotRevealedToday.value = []
    pendingHunters.value = []
    bearGrowl.value = null
    winner.value = null
    winReasonText.value = ''
    mvpPick.value = null
    mvpTag.value = null
    lovers.value = null
    charmed.value = null
    history.value = []
    persist()
  }

  const roleName = (role: RoleKey) => t(`roles.${role}.name`)

  const wolfBeautyId = () => players.value.find((p) => p.role === 'wolfBeauty')?.id ?? null

  const deathCtx = (label: MsgObj) => ({
    opts: options.value,
    dayLabel: label,
    lovers: lovers.value,
    charmed: charmed.value,
    wolfBeautyId: wolfBeautyId(),
  })

  return {
    playerCount,
    boardId,
    counts,
    names,
    options,
    boardsForCount,
    total,
    boardValid,
    setPlayerCount,
    applyBoard,
    adjustRole,
    setNames,
    setOption,
    phase,
    players,
    round,
    night,
    dealIndex,
    alivePlayers,
    speechOrder,
    nightSteps,
    nightStepIndex,
    nightActions,
    witchStock,
    lastGuard,
    lovers,
    charmed,
    seerRevealed,
    currentStep,
    currentScript,
    stepIsHollow,
    dayStep,
    dayDeaths,
    idiotRevealedToday,
    pendingHunter,
    bearGrowl,
    speechIndex,
    voteTarget,
    voteChosen,
    lastVotedOut,
    knightDueled,
    duskLine,
    dawnLine,
    winner,
    winReasonText,
    mvpPick,
    mvpTag,
    startGame,
    dealNext,
    beginNight,
    setAction,
    advanceNight,
    afterReveal,
    hunterShoot,
    nextSpeaker,
    toVote,
    chooseVote,
    castVote,
    setLovers,
    afterIdiotReveal,
    detonate,
    knightDuel,
    setDuskLine,
    endDusk,
    setMvp,
    setMvpTag,
    backToSetup,
    undo,
    canUndo,
    restore,
    persist,
    byId,
    nameOf,
    roleName,
    roleExists,
    roleAlive,
  }
})
