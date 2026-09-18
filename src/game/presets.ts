import type { RoleKey } from './types'

export type BoardTier = 'novice' | 'advanced' | 'expert'

export interface Board {
  id: string
  tier: BoardTier
  label: string
  note: string
  counts: Partial<Record<RoleKey, number>>
}

export const TIER_LABEL: Record<BoardTier, string> = {
  novice: '新手',
  advanced: '進階',
  expert: '高階',
}

export const BOARDS: Record<number, Board[]> = {
  7: [
    {
      id: 'n7',
      tier: 'novice',
      label: '新手局',
      note: '人數偏少、容錯低：錯殺一個神職局勢容易直接崩盤。適合快速試玩。',
      counts: { wolf: 2, seer: 1, witch: 1, villager: 3 },
    },
    {
      id: 'a7-hunter',
      tier: 'advanced',
      label: '獵人局',
      note: '加入獵人，好人多一張反制牌，七人局不會一被刀神就崩。',
      counts: { wolf: 2, seer: 1, witch: 1, hunter: 1, villager: 2 },
    },
    {
      id: 'a7-guard',
      tier: 'advanced',
      label: '守衛局',
      note: '加入守衛，夜晚多一層保護，但平民只剩兩位、屠民速度很快。',
      counts: { wolf: 2, seer: 1, witch: 1, guard: 1, villager: 2 },
    },
  ],
  8: [
    {
      id: 'n8',
      tier: 'novice',
      label: '新手局',
      note: '入門推薦。角色單純，一晚一刀，新手好上手。',
      counts: { wolf: 2, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
    {
      id: 'a8-guard',
      tier: 'advanced',
      label: '守衛局',
      note: '用守衛換掉獵人，夜晚更難刀死神職，白天的資訊卻更少。',
      counts: { wolf: 2, seer: 1, witch: 1, guard: 1, villager: 3 },
    },
    {
      id: 'a8-idiot',
      tier: 'advanced',
      label: '白痴局',
      note: '白痴能吸走一次錯誤投票，適合投票常常投歪的新手團。',
      counts: { wolf: 2, seer: 1, witch: 1, idiot: 1, villager: 3 },
    },
    {
      id: 'a8-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '其中一狼換成白狼王，狼隊多一張白天翻盤牌。',
      counts: { wolf: 1, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
  ],
  9: [
    {
      id: 'n9',
      tier: 'novice',
      label: '新手局',
      note: '最推薦的新手局：三狼讓白天有足夠的討論空間。',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
    {
      id: 'a9-guard',
      tier: 'advanced',
      label: '守衛局',
      note: '守衛取代獵人，狼隊要多花一晚試探才能穩定刀死神職。',
      counts: { wolf: 3, seer: 1, witch: 1, guard: 1, villager: 3 },
    },
    {
      id: 'a9-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '其中一狼換成白狼王，白天隨時可能自爆帶走一人。',
      counts: { wolf: 2, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
    {
      id: 'a9-bear',
      tier: 'advanced',
      label: '熊人局',
      note: '熊人每天早上提供鄰座資訊，白天討論的線索更多。',
      counts: { wolf: 3, seer: 1, witch: 1, bear: 1, villager: 3 },
    },
  ],
  10: [
    {
      id: 'n10',
      tier: 'novice',
      label: '新手局',
      note: '加入守衛，夜晚變化較多，適合玩過一兩輪之後。',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 3 },
    },
    {
      id: 'a10-idiot',
      tier: 'advanced',
      label: '白痴局',
      note: '四神配三狼，好人資訊量充足，適合想多推理的場。',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, idiot: 1, villager: 3 },
    },
    {
      id: 'a10-bear',
      tier: 'advanced',
      label: '熊人局',
      note: '熊人的鄰座資訊配上獵人的槍，好人白天壓力小很多。',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, bear: 1, villager: 3 },
    },
    {
      id: 'e10-hidden',
      tier: 'expert',
      label: '隱狼局',
      note: '一狼換成隱狼：預言家驗不出他，好人得靠發言而不是查驗。',
      counts: { wolf: 2, hiddenWolf: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 3 },
    },
    {
      id: 'e10-knight',
      tier: 'expert',
      label: '騎士局',
      note: '騎士能在白天翻牌決鬥，對跳場面會非常刺激。',
      counts: { wolf: 3, seer: 1, witch: 1, knight: 1, guard: 1, villager: 3 },
    },
  ],
  11: [
    {
      id: 'n11',
      tier: 'novice',
      label: '新手局',
      note: '標準配置，三狼四神四民，節奏穩定。',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'a11-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '狼隊留一張自爆牌，好人推人時要更謹慎。',
      counts: { wolf: 2, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e11-grave',
      tier: 'expert',
      label: '守墓人局',
      note: '守墓人每晚驗證昨天票出的人是不是狼，錯票會立刻被抓出來。',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, gravekeeper: 1, villager: 4 },
    },
  ],
  12: [
    {
      id: 'n12',
      tier: 'novice',
      label: '新手局',
      note: '標準十二人板的簡化版，適合人多的場合。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'a12-idiot',
      tier: 'advanced',
      label: '經典十二人',
      note: '預言家、女巫、獵人、白痴四神 —— 最多人玩的標準板。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, idiot: 1, villager: 4 },
    },
    {
      id: 'a12-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '一狼換白狼王，好人必須提防白天突然少一個神職。',
      counts: { wolf: 3, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e12-beauty',
      tier: 'expert',
      label: '狼美人局',
      note: '狼美人每晚魅惑一人，死時拉他一起走 —— 好人推人前要想清楚。',
      counts: { wolf: 3, wolfBeauty: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e12-knight',
      tier: 'expert',
      label: '騎士局',
      note: '騎士加守衛，好人有兩張反制牌，但都只能用在對的時機。',
      counts: { wolf: 4, seer: 1, witch: 1, knight: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e12-cupid',
      tier: 'expert',
      label: '情侶局',
      note: '丘比特首夜連結兩人，一死俱死；跨陣營情侶會變成第三方。難度最高。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, cupid: 1, villager: 4 },
    },
  ],
  13: [
    {
      id: 'n13',
      tier: 'novice',
      label: '新手局',
      note: '標準配置，四狼四神五民。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 5 },
    },
    {
      id: 'a13-idiot',
      tier: 'advanced',
      label: '五神局',
      note: '五神配四狼，好人容錯高，適合新手比例高的場。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, idiot: 1, villager: 4 },
    },
    {
      id: 'a13-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '狼隊留一張自爆牌，中後期節奏會被打亂。',
      counts: { wolf: 3, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 5 },
    },
  ],
  14: [
    {
      id: 'n14',
      tier: 'novice',
      label: '新手局',
      note: '標準配置，四狼四神六民。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 },
    },
    {
      id: 'a14-six',
      tier: 'advanced',
      label: '六神局',
      note: '神職特別多，好人資訊量大，但屠邊也變得比較快。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, idiot: 1, bear: 1, villager: 4 },
    },
    {
      id: 'a14-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '白狼王加白痴，白天的變數最多。',
      counts: {
        wolf: 3,
        whiteWolfKing: 1,
        seer: 1,
        witch: 1,
        hunter: 1,
        guard: 1,
        idiot: 1,
        villager: 5,
      },
    },
  ],
  15: [
    {
      id: 'n15',
      tier: 'novice',
      label: '新手局',
      note: '標準配置，五狼四神六民。',
      counts: { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 },
    },
    {
      id: 'a15-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '五狼含白狼王，好人需要五神才撐得住。',
      counts: {
        wolf: 4,
        whiteWolfKing: 1,
        seer: 1,
        witch: 1,
        hunter: 1,
        guard: 1,
        idiot: 1,
        villager: 5,
      },
    },
    {
      id: 'e15-beauty',
      tier: 'expert',
      label: '狼美人局',
      note: '狼美人的殉情在大場次特別致命，好人要早點鎖定她。',
      counts: { wolf: 4, wolfBeauty: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 },
    },
  ],
  16: [
    {
      id: 'n16',
      tier: 'novice',
      label: '新手局',
      note: '標準配置，五狼四神七民。',
      counts: { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 7 },
    },
    {
      id: 'e16-chaos',
      tier: 'expert',
      label: '混戰局',
      note: '白狼王、狼美人、騎士、白痴全上場，變數最多的一種玩法。',
      counts: {
        wolf: 3,
        whiteWolfKing: 1,
        wolfBeauty: 1,
        seer: 1,
        witch: 1,
        hunter: 1,
        guard: 1,
        idiot: 1,
        knight: 1,
        villager: 5,
      },
    },
    {
      id: 'e16-cupid',
      tier: 'expert',
      label: '情侶局',
      note: '人多時的情侶局很難收，但跨陣營情侶翻盤的畫面最精彩。',
      counts: { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, cupid: 1, villager: 6 },
    },
  ],
}

export const MIN_PLAYERS = 7
export const MAX_PLAYERS = 16

export const countsTotal = (counts: Partial<Record<RoleKey, number>>): number =>
  Object.values(counts).reduce<number>((sum, n) => sum + (n ?? 0), 0)
