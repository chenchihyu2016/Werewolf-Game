import type { RoleKey, Player, Team } from './types'

export interface RoleDef {
  key: RoleKey
  name: string
  team: Team
  god: boolean
  tier: 'core' | 'advanced' | 'expert'
  summary: string
  strategy: string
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
    strategy:
      '首夜優先刀神職而不是平民。白天別急著站邊，讓隊友先表態；想拿信任就別跟隊友投同一個人。',
    wakesAtNight: true,
  },
  seer: {
    key: 'seer',
    name: '預言家',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '每晚查驗一名玩家，得知對方是「狼人」或「好人」。',
    strategy:
      '第一晚驗發言積極或位置關鍵的人。跳身份要快，並公布「警徽流」（接下來打算驗誰），讓好人知道你的計畫。',
    wakesAtNight: true,
  },
  witch: {
    key: 'witch',
    name: '女巫',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '解藥與毒藥各一瓶，全場各限用一次。解藥只能救當晚被狼人擊殺的人。',
    strategy:
      '首夜能救就救，第二夜起別亂用。毒藥留給已被驗出的狼或發言明顯矛盾的人 —— 最糟的結局是把毒藥帶進棺材。',
    wakesAtNight: true,
  },
  hunter: {
    key: 'hunter',
    name: '獵人',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '出局時可開槍帶走任一名玩家。被女巫毒死時無法開槍。',
    strategy:
      '你的槍是威懾。適度表明「我有技能」能讓狼不敢刀你，但別太早翻牌。要小心女巫：被毒死就開不了槍。',
    wakesAtNight: false,
  },
  guard: {
    key: 'guard',
    name: '守衛',
    team: 'good',
    god: true,
    tier: 'core',
    summary: '每晚守護一名玩家使其免於狼刀，不能連續兩晚守同一人。',
    strategy: '前期守跳出來的預言家，中期守自己。不能連守同一人，第二晚務必換人或空守。',
    wakesAtNight: true,
  },
  villager: {
    key: 'villager',
    name: '平民',
    team: 'good',
    god: false,
    tier: 'core',
    summary: '沒有技能。用推理、發言與投票找出狼人。',
    strategy:
      '你沒有技能，但你的票是全場最重要的資源。專心聽發言、記住誰說了什麼，別當只會附和的劃水民。',
    wakesAtNight: false,
  },
  bear: {
    key: 'bear',
    name: '熊人',
    team: 'good',
    god: true,
    tier: 'advanced',
    summary: '每天早上法官宣布左右最近的存活鄰座是否有狼，有則咆哮。玩家不需操作。',
    strategy:
      '你的資訊是全場共有的。講清楚「昨天有咆哮、今天沒有」這種變化，比單看一次結果有用得多。鄰座出局後偵測對象會換人，記得重算。',
    wakesAtNight: false,
  },
  idiot: {
    key: 'idiot',
    name: '白痴',
    team: 'good',
    god: true,
    tier: 'advanced',
    summary: '被投票出局時翻牌不死，但從此失去投票權。被狼刀或被毒仍會死亡。',
    strategy:
      '翻牌後你是鐵好人但沒有票，所以翻牌前的發言要盡量給資訊。被票出反而能自證清白，不用怕被推。',
    wakesAtNight: false,
  },
  whiteWolfKing: {
    key: 'whiteWolfKing',
    name: '白狼王',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    summary: '白天可自爆並帶走一名玩家，自爆後立刻天黑。被投票出局時不能發動。',
    strategy:
      '藏身份當平民、跟著大家推人最穩，把自爆留到好人快找到神職時再用。悍跳預言家也可行，但跳了就站在明處，自爆的價值會下降。',
    wakesAtNight: true,
  },
  hiddenWolf: {
    key: 'hiddenWolf',
    name: '隱狼',
    team: 'wolf',
    god: false,
    tier: 'advanced',
    summary: '預言家查驗顯示為好人，狼隊友也不知道他是誰，夜晚不與狼人一起睜眼。',
    strategy:
      '你的優勢是驗不出來，所以最好的偽裝就是「老實的平民」。別悍跳也別衝鋒，活到最後比什麼都重要。',
    wakesAtNight: false,
  },
  knight: {
    key: 'knight',
    name: '騎士',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '白天可翻牌與一人決鬥：對方是狼則狼死，是好人則騎士死，當天直接天黑不投票。',
    strategy:
      '別急著決鬥。等到有人悍跳預言家、你有八成把握時再翻牌 —— 決鬥成功等於白拿一狼還不用花票。',
    wakesAtNight: false,
  },
  gravekeeper: {
    key: 'gravekeeper',
    name: '守墓人',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '每晚得知昨天被投票出局的人是不是狼人。第一夜沒有資訊。',
    strategy:
      '你的資訊晚一天，適合拿來驗證昨天的推論而不是主導節奏。一旦發現票錯人，要立刻站出來。',
    wakesAtNight: true,
  },
  wolfBeauty: {
    key: 'wolfBeauty',
    name: '狼美人',
    team: 'wolf',
    god: false,
    tier: 'expert',
    summary: '每晚魅惑一名玩家，狼美人死亡時被魅惑者殉情。',
    strategy:
      '魅惑神職或發言關鍵的人，你死時能一起帶走。但殉情會暴露你們的連結，所以別太早讓自己出局。',
    wakesAtNight: true,
  },
  cupid: {
    key: 'cupid',
    name: '丘比特',
    team: 'good',
    god: true,
    tier: 'expert',
    summary: '首夜連結兩名玩家成為情侶，一死俱死。跨陣營情侶會形成第三方陣營。',
    strategy:
      '連結兩個好人最安全。連到一狼一好人會變成第三方陣營，難度高但很有趣 —— 連完記得先想清楚自己要幫誰贏。',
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
