import type { RoleKey, Player, Team } from './types'

export interface RoleDef {
  key: RoleKey
  team: Team
  god: boolean
  tier: 'core' | 'advanced' | 'expert'
  wakesAtNight: boolean
}

export const ROLES: Record<RoleKey, RoleDef> = {
  wolf: {
    key: 'wolf',
    team: 'wolf',
    god: false,
    tier: 'core',
    wakesAtNight: true,
  },
  seer: {
    key: 'seer',
    team: 'good',
    god: true,
    tier: 'core',
    wakesAtNight: true,
  },
  witch: {
    key: 'witch',
    team: 'good',
    god: true,
    tier: 'core',
    wakesAtNight: true,
  },
  hunter: {
    key: 'hunter',
    team: 'good',
    god: true,
    tier: 'core',
    wakesAtNight: false,
  },
  guard: {
    key: 'guard',
    team: 'good',
    god: true,
    tier: 'core',
    wakesAtNight: true,
  },
  villager: {
    key: 'villager',
    team: 'good',
    god: false,
    tier: 'core',
    wakesAtNight: false,
  },
  bear: {
    key: 'bear',
    team: 'good',
    god: true,
    tier: 'advanced',
    wakesAtNight: false,
  },
  idiot: {
    key: 'idiot',
    team: 'good',
    god: true,
    tier: 'advanced',
    wakesAtNight: false,
  },
  whiteWolfKing: {
    key: 'whiteWolfKing',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    wakesAtNight: true,
  },
  hiddenWolf: {
    key: 'hiddenWolf',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    wakesAtNight: false,
  },
  knight: {
    key: 'knight',
    team: 'good',
    god: true,
    tier: 'expert',
    wakesAtNight: false,
  },
  gravekeeper: {
    key: 'gravekeeper',
    team: 'good',
    god: true,
    tier: 'expert',
    wakesAtNight: true,
  },
  wolfBeauty: {
    key: 'wolfBeauty',
    team: 'wolf',
    god: false,
    tier: 'expert',
    wakesAtNight: true,
  },
  cupid: {
    key: 'cupid',
    team: 'good',
    god: true,
    tier: 'expert',
    wakesAtNight: true,
  },
}

export const ROLE_ORDER: RoleKey[] = [
  'wolf',
  'whiteWolfKing',
  'hiddenWolf',
  'wolfBeauty',
  'seer',
  'witch',
  'hunter',
  'guard',
  'idiot',
  'bear',
  'knight',
  'gravekeeper',
  'cupid',
  'villager',
]

export const isWolf = (p: Player): boolean => ROLES[p.role].team === 'wolf'
export const isGod = (p: Player): boolean => ROLES[p.role].team === 'good' && ROLES[p.role].god
export const isPlainVillager = (p: Player): boolean =>
  ROLES[p.role].team === 'good' && !ROLES[p.role].god

export const canDetonate = (p: Player): boolean => isWolf(p) && p.role !== 'hiddenWolf'

export function seerSeesWolf(players: Player[], target: Player): boolean {
  if (!isWolf(target)) return false
  if (target.role !== 'hiddenWolf') return true
  return !players.some((p) => p.alive && p.id !== target.id && isWolf(p))
}

export function wolfKillers(players: Player[]): Player[] {
  const living = players.filter((p) => p.alive && isWolf(p))
  const awake = living.filter((p) => ROLES[p.role].wakesAtNight)
  return awake.length ? awake : living
}
