import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Winner } from '../game/types'

export interface MvpRecord {
  round: number
  name: string
  role: string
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
  } catch {}
}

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
