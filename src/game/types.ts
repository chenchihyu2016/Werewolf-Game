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

/** 死因會影響後續技能能不能發動（例如獵人被毒不能開槍），所以必須記錄。 */
export type DeathCause =
  'wolf' | 'poison' | 'vote' | 'hunter' | 'knight' | 'whiteWolfKing' | 'lover' | 'charm'

export interface Player {
  id: number
  seat: number
  name: string
  role: RoleKey
  alive: boolean
  cause: DeathCause | null
  deadOn: string | null
  /** 白痴翻牌後失去投票權 */
  canVote: boolean
  idiotRevealed: boolean
}

export type WinMode = 'side' | 'all'
export type SpeechMode = 'countdown' | 'stopwatch' | 'none'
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
  voiceOn: boolean
}

export const DEFAULT_OPTIONS: GameOptions = {
  winMode: 'side',
  sameGuardSameSaveDies: true,
  witchSelfSaveFirstNightOnly: true,
  witchNoDoubleSameNight: true,
  hunterBlockedByPoison: true,
  callDeadRoles: true,
  hiddenWolfTriggersBear: false,
  speechMode: 'countdown',
  speechSeconds: 90,
  voiceOn: true,
}
