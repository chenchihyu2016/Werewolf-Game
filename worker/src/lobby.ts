import { BOARDS, MAX_PLAYERS } from '../../src/game/presets'
import { ROLES } from '../../src/game/roles'
import { DEFAULT_OPTIONS, type GameOptions, type RoleKey } from '../../src/game/types'
import {
  act,
  forceSkip,
  gameView,
  startGame,
  type Action,
  type GameState,
  type GameView,
  type Rng,
} from './engine'

export interface Seat {
  id: number
  name: string
  token: string
}

export interface RoomState {
  code: string
  ownerId: number | null
  seats: Seat[]
  nextId: number
  round: number
  boardId: string
  counts: Partial<Record<RoleKey, number>>
  options: GameOptions
  game: GameState | null
}

export interface SeatView {
  id: number
  name: string
  online: boolean
}

export interface RoomView {
  code: string
  you: number
  hostId: number | null
  round: number
  seats: SeatView[]
  boardId: string
  counts: Partial<Record<RoleKey, number>>
  options: GameOptions
  game: GameView | null
}

export type ClientMessage =
  | { t: 'join'; name: string }
  | { t: 'rejoin'; token: string }
  | { t: 'rename'; name: string }
  | { t: 'seat'; order: number[] }
  | { t: 'kick'; id: number }
  | { t: 'host'; id: number }
  | {
      t: 'config'
      boardId: string
      counts: Partial<Record<RoleKey, number>>
      options: Partial<GameOptions>
    }
  | { t: 'start' }
  | { t: 'skip' }
  | { t: 'again' }
  | { t: 'act'; a: Action }

export type ServerMessage =
  | { t: 'welcome'; you: number; token: string }
  | { t: 'state'; view: RoomView }
  | { t: 'error'; message: string }

export const NAME_MAX = 10
export const CLOSE_KICKED = 4000
export const CLOSE_NO_ROOM = 4004

export function newRoom(code: string): RoomState {
  return {
    code,
    ownerId: null,
    seats: [],
    nextId: 1,
    round: 1,
    boardId: '',
    counts: {},
    options: { ...DEFAULT_OPTIONS },
    game: null,
  }
}

function syncBoard(state: RoomState) {
  if (state.boardId === 'custom') return
  const board = BOARDS[state.seats.length]?.[0]
  state.boardId = board?.id ?? ''
  state.counts = board ? { ...board.counts } : {}
}

export function join(state: RoomState, rawName: string, token: string): Seat | string {
  if (state.game) return '遊戲已經開始，無法加入。'
  if (state.seats.length >= MAX_PLAYERS) return `房間已滿（最多 ${MAX_PLAYERS} 人）。`
  const id = state.nextId
  const name = rawName.trim().slice(0, NAME_MAX) || `玩家${id}`
  const seat = { id, name, token }
  state.nextId += 1
  state.seats.push(seat)
  state.ownerId ??= id
  syncBoard(state)
  return seat
}

export function rejoin(state: RoomState, token: string): Seat | null {
  return state.seats.find((s) => s.token === token) ?? null
}

export function rename(state: RoomState, id: number, rawName: string): string | null {
  if (state.game) return '遊戲開始後不能改名。'
  const seat = state.seats.find((s) => s.id === id)
  if (!seat) return '找不到你的座位。'
  seat.name = rawName.trim().slice(0, NAME_MAX) || `玩家${id}`
  return null
}

export function hostOf(state: RoomState, online: Set<number>): number | null {
  if (state.ownerId === null) return null
  const start = state.seats.findIndex((s) => s.id === state.ownerId)
  const ring = [...state.seats.slice(start), ...state.seats.slice(0, start)]
  return ring.find((s) => online.has(s.id))?.id ?? state.ownerId
}

export function reorder(state: RoomState, order: number[]): string | null {
  if (state.game) return '遊戲開始後不能調整座位。'
  const ids = state.seats.map((s) => s.id)
  if (
    !Array.isArray(order) ||
    order.length !== ids.length ||
    [...order].sort().join() !== [...ids].sort().join()
  ) {
    return '座位名單已變動，請重新整理。'
  }
  state.seats = order.map((id) => state.seats.find((s) => s.id === id)!)
  return null
}

export function kick(state: RoomState, id: number): string | null {
  if (state.game) return '遊戲開始後不能移除玩家。'
  if (id === state.ownerId) return '不能移除房主。'
  state.seats = state.seats.filter((s) => s.id !== id)
  syncBoard(state)
  return null
}

export function transfer(state: RoomState, id: number, online: Set<number>): string | null {
  if (state.game) return '遊戲開始後不能移交主持人。'
  if (!state.seats.some((s) => s.id === id)) return '找不到這位玩家。'
  if (!online.has(id)) return '這位玩家離線，無法設為主持人。'
  state.ownerId = id
  return null
}

export function configure(
  state: RoomState,
  boardId: string,
  counts: Partial<Record<RoleKey, number>>,
  options: Partial<GameOptions>,
): string | null {
  if (state.game) return '遊戲開始後不能修改設定。'
  const clean: Partial<Record<RoleKey, number>> = {}
  Object.entries(counts ?? {}).forEach(([role, n]) => {
    if (role in ROLES && Number.isInteger(n) && n >= 0 && n <= MAX_PLAYERS) {
      clean[role as RoleKey] = n
    }
  })
  const opts: Record<string, unknown> = { ...state.options }
  Object.entries(DEFAULT_OPTIONS).forEach(([key, fallback]) => {
    const v = (options as Record<string, unknown> | undefined)?.[key]
    if (v !== undefined && typeof v === typeof fallback) opts[key] = v
  })
  state.boardId = typeof boardId === 'string' ? boardId : 'custom'
  state.counts = clean
  state.options = opts as unknown as GameOptions
  return null
}

export function handle(
  state: RoomState,
  you: number,
  msg: ClientMessage,
  online: Set<number>,
  now: number,
  rng: Rng,
): string | null {
  const denied = (label: string) =>
    hostOf(state, online) === you ? null : `只有主持人可以${label}。`
  switch (msg.t) {
    case 'rename':
      return rename(state, you, String(msg.name ?? ''))
    case 'seat':
      return denied('調整座位') ?? reorder(state, msg.order)
    case 'kick':
      return denied('移除玩家') ?? kick(state, msg.id)
    case 'host':
      return denied('移交主持人') ?? transfer(state, msg.id, online)
    case 'config':
      return denied('修改設定') ?? configure(state, msg.boardId, msg.counts, msg.options)
    case 'start': {
      if (denied('開始遊戲')) return denied('開始遊戲')
      if (state.game) return '遊戲已經開始。'
      const game = startGame(state.seats, state.counts, state.options, now, rng)
      if (typeof game === 'string') return game
      state.game = game
      return null
    }
    case 'skip':
      if (!state.game) return '遊戲還沒開始。'
      if (denied('強制跳過')) return denied('強制跳過')
      forceSkip(state.game, now, rng)
      return null
    case 'again':
      if (denied('重新開局')) return denied('重新開局')
      if (state.game) state.round += 1
      state.game = null
      return null
    case 'act':
      if (!state.game) return '遊戲還沒開始。'
      if (!msg.a || typeof msg.a !== 'object') return '未知的操作。'
      return act(state.game, you, msg.a, now, rng)
    default:
      return '未知的操作。'
  }
}

export function viewFor(state: RoomState, you: number, online: Set<number>): RoomView {
  return {
    code: state.code,
    you,
    hostId: hostOf(state, online),
    round: state.round,
    seats: state.seats.map((s) => ({ id: s.id, name: s.name, online: online.has(s.id) })),
    boardId: state.boardId,
    counts: state.counts,
    options: state.options,
    game: state.game ? gameView(state.game, you) : null,
  }
}
