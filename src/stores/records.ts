import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Winner } from '../game/types'

export interface MvpRecord {
  round: number
  name: string
  role: string
  tag: string
  winner: Winner
  at: number
}

const KEY = 'werewolf-judge:records'

function load(): MvpRecord[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as MvpRecord[]) : []
  } catch {
    return []
  }
}

function save(list: MvpRecord[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* 無痕模式或空間不足時就不存，不影響遊戲 */
  }
}

/**
 * MVP 紀錄刻意用 localStorage 而不是 sessionStorage：
 * 現場最常發生的不是「玩完關網頁」，而是誤觸重整或分頁被系統回收。
 * 要清空得按下「結束聚會」，是明確的動作。
 */
export const useRecordsStore = defineStore('records', () => {
  const list = ref<MvpRecord[]>(load())

  const leaderboard = computed(() => {
    const tally = new Map<string, number>()
    list.value.forEach((r) => tally.set(r.name, (tally.get(r.name) ?? 0) + 1))
    return [...tally.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  })

  function add(record: MvpRecord) {
    list.value = [...list.value, record]
    save(list.value)
  }

  function clear() {
    list.value = []
    save(list.value)
  }

  return { list, leaderboard, add, clear }
})
