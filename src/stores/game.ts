import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { GameOptions, Player, RoleKey, Winner } from '../game/types'
import { DEFAULT_OPTIONS } from '../game/types'
import { BOARDS, countsTotal } from '../game/presets'
import { ROLES } from '../game/roles'
import { buildNightSteps, type NightStepId } from '../game/nightFlow'
import {
  emptyNightActions,
  resolveNightSeeds,
  type DeathSeed,
  type NightActions,
} from '../game/resolve'
import { applyDeaths } from '../game/deaths'
import { checkWin } from '../game/win'
import { bearGrowls } from '../game/bear'
import { dawnScript, nightScript } from '../game/lines'

const SESSION_KEY = 'werewolf-judge:session'

export type Phase = 'setup' | 'deal' | 'night' | 'day' | 'result'
export type DayStep = 'reveal' | 'hunter' | 'speech' | 'vote'

const defaultNames = (n: number) => Array.from({ length: n }, (_, i) => `玩家${i + 1}`)

function shuffle<T>(input: T[]): T[] {
  const arr = [...input]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export const useGameStore = defineStore('game', () => {
  /* ---------------- 設定 ---------------- */
  const playerCount = ref(9)
  const boardId = ref(BOARDS[9][0].id)
  const counts = ref<Partial<Record<RoleKey, number>>>({ ...BOARDS[9][0].counts })
  const names = ref<string[]>(defaultNames(9))
  const options = ref<GameOptions>({ ...DEFAULT_OPTIONS })

  /* ---------------- 局內 ---------------- */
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
  const pendingHunter = ref<number | null>(null)
  const hunterFromVote = ref(false)
  const bearGrowl = ref<boolean | null>(null)
  const speechIndex = ref(0)
  const voteTarget = ref<number | null>(null)
  const voteChosen = ref(false)

  const winner = ref<Winner>(null)
  const mvpPick = ref<number | null>(null)
  const mvpTag = ref<string | null>(null)

  const history = ref<string[]>([])

  /* ---------------- 讀取／保存 ---------------- */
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
      pendingHunter: pendingHunter.value,
      hunterFromVote: hunterFromVote.value,
      bearGrowl: bearGrowl.value,
      speechIndex: speechIndex.value,
      voteTarget: voteTarget.value,
      voteChosen: voteChosen.value,
      winner: winner.value,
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
    options.value = s.options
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
    pendingHunter.value = s.pendingHunter
    hunterFromVote.value = s.hunterFromVote
    bearGrowl.value = s.bearGrowl
    speechIndex.value = s.speechIndex
    voteTarget.value = s.voteTarget
    voteChosen.value = s.voteChosen
    winner.value = s.winner
    mvpPick.value = s.mvpPick
    mvpTag.value = s.mvpTag
  }

  /** 誤觸重新整理是現場最常見的意外，狀態寫進 sessionStorage 才能續玩。 */
  function persist() {
    try {
      sessionStorage.setItem(SESSION_KEY, serialize())
    } catch {
      /* noop */
    }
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

  /* ---------------- 查詢 ---------------- */
  const alivePlayers = computed(() => players.value.filter((p) => p.alive))
  const boardsForCount = computed(() => BOARDS[playerCount.value] ?? [])
  const total = computed(() => countsTotal(counts.value))
  const boardValid = computed(() => total.value === playerCount.value)
  const currentStep = computed<NightStepId>(() => nightSteps.value[nightStepIndex.value] ?? 'open')
  const currentScript = computed(() => nightScript(nightSteps.value, nightStepIndex.value))
  const byId = (id: number | null) =>
    id === null ? null : (players.value.find((p) => p.id === id) ?? null)
  const nameOf = (id: number | null) => byId(id)?.name ?? '—'
  const roleExists = (role: RoleKey) => players.value.some((p) => p.role === role)
  const roleAlive = (role: RoleKey) => players.value.some((p) => p.role === role && p.alive)
  /** callDeadRoles 開啟時，已出局角色的步驟仍會出現，但不需要選目標 */
  const stepIsHollow = (role: RoleKey) => roleExists(role) && !roleAlive(role)

  /* ---------------- 設定階段 ---------------- */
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

  /* ---------------- 開局 ---------------- */
  function startGame() {
    const deck: RoleKey[] = []
    ;(Object.keys(counts.value) as RoleKey[]).forEach((role) => {
      for (let i = 0; i < (counts.value[role] ?? 0); i++) deck.push(role)
    })
    const shuffled = shuffle(deck)

    players.value = names.value.slice(0, playerCount.value).map((name, i) => ({
      id: i + 1,
      seat: i + 1,
      name: name.trim() || `玩家${i + 1}`,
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
    night.value = 0
    dealIndex.value = 0
    winner.value = null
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

  /* ---------------- 夜晚 ---------------- */
  function beginNight() {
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
    const seeds = resolveNightSeeds(nightActions.value, options.value)
    const outcome = applyDeaths(players.value, seeds, {
      opts: options.value,
      dayLabel: `第 ${night.value} 夜`,
      lovers: lovers.value,
      charmed: charmed.value,
      wolfBeautyId: players.value.find((p) => p.role === 'wolfBeauty')?.id ?? null,
    })

    if (nightActions.value.guardTarget !== null) lastGuard.value = nightActions.value.guardTarget
    if (nightActions.value.charmTarget !== null) charmed.value = nightActions.value.charmTarget

    dayDeaths.value = outcome.died
    idiotRevealedToday.value = outcome.idiotRevealed
    pendingHunter.value = outcome.pending[0]?.playerId ?? null
    hunterFromVote.value = false

    const bear = players.value.find((p) => p.role === 'bear')
    bearGrowl.value = bear ? bearGrowls(players.value, bear.id, options.value) : null

    dayStep.value = 'reveal'
    speechIndex.value = 0
    voteTarget.value = null
    voteChosen.value = false
    phase.value = 'day'
    persist()
  }

  const dawnLine = computed(() => dawnScript(dayDeaths.value.map((d) => nameOf(d.id))))

  /* ---------------- 白天 ---------------- */
  function settleOrContinue(afterVote: boolean): boolean {
    const w = checkWin(players.value, options.value, lovers.value)
    if (w) {
      winner.value = w
      phase.value = 'result'
      persist()
      return true
    }
    if (pendingHunter.value !== null) {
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
    dayStep.value = options.value.speechMode === 'none' ? 'vote' : 'speech'
    speechIndex.value = 0
    persist()
  }

  function hunterShoot(targetId: number | null) {
    snapshot()
    const fromVote = hunterFromVote.value
    pendingHunter.value = null
    if (targetId !== null) {
      const outcome = applyDeaths(players.value, [{ id: targetId, cause: 'hunter' }], {
        opts: options.value,
        dayLabel: `第 ${night.value} 天`,
        lovers: lovers.value,
        charmed: charmed.value,
        wolfBeautyId: players.value.find((p) => p.role === 'wolfBeauty')?.id ?? null,
      })
      dayDeaths.value = [...dayDeaths.value, ...outcome.died]
      pendingHunter.value = outcome.pending[0]?.playerId ?? null
    }
    if (settleOrContinue(fromVote)) return
    if (fromVote) {
      beginNight()
      return
    }
    dayStep.value = options.value.speechMode === 'none' ? 'vote' : 'speech'
    persist()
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

  function castVote() {
    snapshot()
    if (voteTarget.value !== null) {
      const outcome = applyDeaths(players.value, [{ id: voteTarget.value, cause: 'vote' }], {
        opts: options.value,
        dayLabel: `第 ${night.value} 天`,
        lovers: lovers.value,
        charmed: charmed.value,
        wolfBeautyId: players.value.find((p) => p.role === 'wolfBeauty')?.id ?? null,
      })
      idiotRevealedToday.value = outcome.idiotRevealed
      pendingHunter.value = outcome.pending[0]?.playerId ?? null
    }
    if (settleOrContinue(true)) return
    beginNight()
  }

  /* ---------------- 結算 ---------------- */
  function setMvp(id: number) {
    mvpPick.value = id
    persist()
  }
  function setMvpTag(tag: string | null) {
    mvpTag.value = mvpTag.value === tag ? null : tag
    persist()
  }

  /** 回到設定畫面全部重來，保留名單、板子與規則設定。 */
  function backToSetup(nextRound = false) {
    if (nextRound) round.value += 1
    phase.value = 'setup'
    players.value = []
    night.value = 0
    dayDeaths.value = []
    idiotRevealedToday.value = []
    pendingHunter.value = null
    bearGrowl.value = null
    winner.value = null
    mvpPick.value = null
    mvpTag.value = null
    lovers.value = null
    charmed.value = null
    history.value = []
    persist()
  }

  const roleName = (role: RoleKey) => ROLES[role].name

  return {
    // 設定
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
    // 局內
    phase,
    players,
    round,
    night,
    dealIndex,
    alivePlayers,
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
    dawnLine,
    winner,
    mvpPick,
    mvpTag,
    // 動作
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
    setMvp,
    setMvpTag,
    backToSetup,
    undo,
    canUndo,
    restore,
    persist,
    // 工具
    byId,
    nameOf,
    roleName,
    roleExists,
    roleAlive,
  }
})
