export type RoleKey =
  | 'villager'
  | 'wolf'
  | 'seer'
  | 'witch'
  | 'hunter'
  | 'guard'
  | 'bear'
  | 'idiot'
  | 'whiteWolfKing'
  | 'hiddenWolf'
  | 'knight'
  | 'gravekeeper'
  | 'wolfBeauty'
  | 'cupid'

export type Team = 'good' | 'wolf'

export type MsgObj = { k: string; p?: Record<string, unknown> }
export type Msg = string | MsgObj | Msg[]

export type DeathCause =
  'wolf' | 'poison' | 'vote' | 'hunter' | 'knight' | 'whiteWolfKing' | 'lover' | 'charm'

export interface Player {
  id: number
  seat: number
  name: string
  role: RoleKey
  alive: boolean
  cause: DeathCause | null
  deadOn: MsgObj | null
  canVote: boolean
  idiotRevealed: boolean
}

export type WinMode = 'side' | 'all'
export type SpeechMode = 'countdown' | 'stopwatch' | 'none'
export type NightSound = 'howl' | 'piano' | 'snowfall'
export type Winner = 'good' | 'wolf' | 'lovers' | null

export interface GameOptions {
  winMode: WinMode
  sameGuardSameSaveDies: boolean
  witchSelfSaveFirstNightOnly: boolean
  witchNoDoubleSameNight: boolean
  hunterBlockedByPoison: boolean
  callDeadRoles: boolean
  hiddenWolfTriggersBear: boolean
  speechMode: SpeechMode
  speechSeconds: number
  voiceVolume: number
  voiceName: string | null
  musicVolume: number
  nightSound: NightSound
  godMinSeconds: number
  nightSeconds: number
  voteSeconds: number
}

export const DEFAULT_OPTIONS: GameOptions = {
  winMode: 'side',
  sameGuardSameSaveDies: true,
  witchSelfSaveFirstNightOnly: true,
  witchNoDoubleSameNight: true,
  hunterBlockedByPoison: true,
  callDeadRoles: true,
  hiddenWolfTriggersBear: false,
  speechMode: 'none',
  speechSeconds: 120,
  voiceVolume: 100,
  voiceName: null,
  musicVolume: 50,
  nightSound: 'howl',
  godMinSeconds: 15,
  nightSeconds: 0,
  voteSeconds: 0,
}
