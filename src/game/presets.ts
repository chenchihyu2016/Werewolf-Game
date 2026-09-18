import type { RoleKey } from './types'

export type BoardTier = 'novice' | 'advanced'

export interface Board {
  id: string
  tier: BoardTier
  label: string
  note: string
  counts: Partial<Record<RoleKey, number>>
}

const novice = (
  playerCount: number,
  counts: Partial<Record<RoleKey, number>>,
  note: string,
): Board => ({ id: `n${playerCount}`, tier: 'novice', label: '新手局', note, counts })

/**
 * 每個人數提供一到多個板子。新手局只使用核心六角色，
 * 第一次玩的人只需要記住自己那一行就能開始。
 */
export const BOARDS: Record<number, Board[]> = {
  7: [
    novice(
      7,
      { wolf: 2, seer: 1, witch: 1, villager: 3 },
      '人數偏少、容錯低：錯殺一個神職局勢容易直接崩盤。適合快速試玩。',
    ),
  ],
  8: [
    novice(
      8,
      { wolf: 2, seer: 1, witch: 1, hunter: 1, villager: 3 },
      '入門推薦。角色單純，一晚一刀，新手好上手。',
    ),
  ],
  9: [
    novice(
      9,
      { wolf: 3, seer: 1, witch: 1, hunter: 1, villager: 3 },
      '最推薦的新手局：三狼讓白天有足夠的討論空間。',
    ),
    {
      id: 'a9-wwk',
      tier: 'advanced',
      label: '白狼王局',
      note: '其中一狼換成白狼王，狼隊多一張白天翻盤牌。',
      counts: { wolf: 2, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
  ],
  10: [
    novice(
      10,
      { wolf: 3, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 3 },
      '加入守衛，夜晚變化較多，適合玩過一兩輪之後。',
    ),
    {
      id: 'a10-bear',
      tier: 'advanced',
      label: '熊人局',
      note: '熊人每天早上提供鄰座資訊，白天討論的線索更多。',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, bear: 1, villager: 3 },
    },
  ],
  11: [novice(11, { wolf: 3, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 }, '標準配置。')],
  12: [
    novice(
      12,
      { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
      '標準十二人板的簡化版，適合人多的場合。',
    ),
    {
      id: 'a12-idiot',
      tier: 'advanced',
      label: '白痴局',
      note: '經典十二人板：預言家、女巫、獵人、白痴四神。',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, idiot: 1, villager: 4 },
    },
  ],
  13: [novice(13, { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 5 }, '標準配置。')],
  14: [novice(14, { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 }, '標準配置。')],
  15: [novice(15, { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 }, '標準配置。')],
  16: [novice(16, { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 7 }, '標準配置。')],
}

export const MIN_PLAYERS = 7
export const MAX_PLAYERS = 16

export const countsTotal = (counts: Partial<Record<RoleKey, number>>): number =>
  Object.values(counts).reduce<number>((sum, n) => sum + (n ?? 0), 0)
