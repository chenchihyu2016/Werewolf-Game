import type { RoleKey, Player, Team } from './types'

export interface RoleDef {
  key: RoleKey
  name: string
  team: Team
  /** 神職。屠邊判定要用：好人 = 神職 + 平民 */
  god: boolean
  tier: 'core' | 'advanced' | 'expert'
  summary: string
  /** 夜晚是否需要被叫醒 */
  wakesAtNight: boolean
}

export const ROLES: Record<RoleKey, RoleDef> = {
  wolf: {
    key: 'wolf',
    name: '狼人',
    team: 'wolf',
    god: false,
    tier: 'core',
    summary: '每晚與同伴共同擊殺一名玩家，白天偽裝成好人誤導投票。',
    wakesAtNight: true,
  },
  seer: {
    key: 'seer',
    name: '預言家',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '每晚查驗一名玩家，得知對方是「狼人」或「好人」。',
    wakesAtNight: true,
  },
  witch: {
    key: 'witch',
    name: '女巫',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '解藥與毒藥各一瓶，全場各限用一次。解藥只能救當晚被狼人擊殺的人。',
    wakesAtNight: true,
  },
  hunter: {
    key: 'hunter',
    name: '獵人',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '出局時可開槍帶走任一名玩家。被女巫毒死時無法開槍。',
    wakesAtNight: false,
  },
  guard: {
    key: 'guard',
    name: '守衛',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '每晚守護一名玩家使其免於狼刀，不能連續兩晚守同一人。',
    wakesAtNight: true,
  },
  villager: {
    key: 'villager',
    name: '平民',
    team: 'good',
    god: false,
    tier: 'core',
    summary: '沒有技能。用推理、發言與投票找出狼人。',
    wakesAtNight: false,
  },
  bear: {
    key: 'bear',
    name: '熊人',
    team: 'good',
    god: true,
    tier: 'advanced',
    summary: '每天早上法官宣布左右最近的存活鄰座是否有狼，有則咆哮。玩家不需操作。',
    wakesAtNight: false,
  },
  idiot: {
    key: 'idiot',
    name: '白痴',
    team: 'good',
    god: true,
    tier: 'advanced',
    summary: '被投票出局時翻牌不死，但從此失去投票權。被狼刀或被毒仍會死亡。',
    wakesAtNight: false,
  },
  whiteWolfKing: {
    key: 'whiteWolfKing',
    name: '白狼王',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    summary: '白天可自爆並帶走一名玩家，自爆後立刻天黑。被投票出局時不能發動。',
    wakesAtNight: true,
  },
  hiddenWolf: {
    key: 'hiddenWolf',
    name: '隱狼',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    summary: '預言家查驗顯示為好人，狼隊友也不知道他是誰，夜晚不與狼人一起睜眼。',
    wakesAtNight: false,
  },
  knight: {
    key: 'knight',
    name: '騎士',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '白天可翻牌與一人決鬥：對方是狼則狼死，是好人則騎士死，當天直接天黑不投票。',
    wakesAtNight: false,
  },
  gravekeeper: {
    key: 'gravekeeper',
    name: '守墓人',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '每晚得知昨天被投票出局的人是不是狼人。第一夜沒有資訊。',
    wakesAtNight: true,
  },
  wolfBeauty: {
    key: 'wolfBeauty',
    name: '狼美人',
    team: 'wolf',
    god: false,
    tier: 'expert',
    summary: '每晚魅惑一名玩家，狼美人死亡時被魅惑者殉情。',
    wakesAtNight: true,
  },
  cupid: {
    key: 'cupid',
    name: '丘比特',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '首夜連結兩名玩家成為情侶，一死俱死。跨陣營情侶會形成第三方陣營。',
    wakesAtNight: true,
  },
}

/** 設定頁與說明頁的顯示順序 */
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
