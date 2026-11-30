import type { RoleKey } from './types'

export type BoardTier = 'novice' | 'advanced' | 'expert'

export interface Board {
  id: string
  tier: BoardTier
  counts: Partial<Record<RoleKey, number>>
}

export const BOARDS: Record<number, Board[]> = {
  7: [
    {
      id: 'n7',
      tier: 'novice',
      counts: { wolf: 2, seer: 1, witch: 1, villager: 3 },
    },
    {
      id: 'a7-hunter',
      tier: 'advanced',
      counts: { wolf: 2, seer: 1, witch: 1, hunter: 1, villager: 2 },
    },
    {
      id: 'a7-guard',
      tier: 'advanced',
      counts: { wolf: 2, seer: 1, witch: 1, guard: 1, villager: 2 },
    },
  ],
  8: [
    {
      id: 'n8',
      tier: 'novice',
      counts: { wolf: 2, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
    {
      id: 'a8-guard',
      tier: 'advanced',
      counts: { wolf: 2, seer: 1, witch: 1, guard: 1, villager: 3 },
    },
    {
      id: 'a8-idiot',
      tier: 'advanced',
      counts: { wolf: 2, seer: 1, witch: 1, idiot: 1, villager: 3 },
    },
    {
      id: 'a8-wwk',
      tier: 'advanced',
      counts: { wolf: 1, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
  ],
  9: [
    {
      id: 'n9',
      tier: 'novice',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
    {
      id: 'a9-guard',
      tier: 'advanced',
      counts: { wolf: 3, seer: 1, witch: 1, guard: 1, villager: 3 },
    },
    {
      id: 'a9-wwk',
      tier: 'advanced',
      counts: { wolf: 2, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, villager: 3 },
    },
    {
      id: 'a9-bear',
      tier: 'advanced',
      counts: { wolf: 3, seer: 1, witch: 1, bear: 1, villager: 3 },
    },
  ],
  10: [
    {
      id: 'n10',
      tier: 'novice',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 3 },
    },
    {
      id: 'a10-idiot',
      tier: 'advanced',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, idiot: 1, villager: 3 },
    },
    {
      id: 'a10-bear',
      tier: 'advanced',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, bear: 1, villager: 3 },
    },
    {
      id: 'e10-hidden',
      tier: 'expert',
      counts: { wolf: 2, hiddenWolf: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 3 },
    },
    {
      id: 'e10-knight',
      tier: 'expert',
      counts: { wolf: 3, seer: 1, witch: 1, knight: 1, guard: 1, villager: 3 },
    },
  ],
  11: [
    {
      id: 'n11',
      tier: 'novice',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'a11-wwk',
      tier: 'advanced',
      counts: { wolf: 2, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e11-grave',
      tier: 'expert',
      counts: { wolf: 3, seer: 1, witch: 1, hunter: 1, gravekeeper: 1, villager: 4 },
    },
  ],
  12: [
    {
      id: 'n12',
      tier: 'novice',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'a12-idiot',
      tier: 'advanced',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, idiot: 1, villager: 4 },
    },
    {
      id: 'a12-wwk',
      tier: 'advanced',
      counts: { wolf: 3, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e12-beauty',
      tier: 'expert',
      counts: { wolf: 3, wolfBeauty: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e12-knight',
      tier: 'expert',
      counts: { wolf: 4, seer: 1, witch: 1, knight: 1, guard: 1, villager: 4 },
    },
    {
      id: 'e12-cupid',
      tier: 'expert',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, cupid: 1, villager: 4 },
    },
  ],
  13: [
    {
      id: 'n13',
      tier: 'novice',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 5 },
    },
    {
      id: 'a13-idiot',
      tier: 'advanced',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, idiot: 1, villager: 4 },
    },
    {
      id: 'a13-wwk',
      tier: 'advanced',
      counts: { wolf: 3, whiteWolfKing: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 5 },
    },
  ],
  14: [
    {
      id: 'n14',
      tier: 'novice',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 },
    },
    {
      id: 'a14-six',
      tier: 'advanced',
      counts: { wolf: 4, seer: 1, witch: 1, hunter: 1, guard: 1, idiot: 1, bear: 1, villager: 4 },
    },
    {
      id: 'a14-wwk',
      tier: 'advanced',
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
      counts: { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 },
    },
    {
      id: 'a15-wwk',
      tier: 'advanced',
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
      counts: { wolf: 4, wolfBeauty: 1, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 6 },
    },
  ],
  16: [
    {
      id: 'n16',
      tier: 'novice',
      counts: { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, villager: 7 },
    },
    {
      id: 'e16-chaos',
      tier: 'expert',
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
      counts: { wolf: 5, seer: 1, witch: 1, hunter: 1, guard: 1, cupid: 1, villager: 6 },
    },
  ],
}

export const MIN_PLAYERS = 7
export const MAX_PLAYERS = 16

export const countsTotal = (counts: Partial<Record<RoleKey, number>>): number =>
  Object.values(counts).reduce<number>((sum, n) => sum + (n ?? 0), 0)
