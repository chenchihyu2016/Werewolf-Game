<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useGameStore } from '../stores/game'
import { ROLES, ROLE_ORDER } from '../game/roles'
import type { RoleKey } from '../game/types'

const game = useGameStore()

const tiers: { key: 'core' | 'advanced' | 'expert'; label: string; note: string }[] = [
  { key: 'core', label: '核心角色', note: '新手局只會用到這六種。' },
  { key: 'advanced', label: '進階角色', note: '玩過一兩輪之後再加。' },
  { key: 'expert', label: '高階角色', note: '規則交互較多，建議全場都熟悉後再開。' },
]

const byTier = (tier: string) => ROLE_ORDER.filter((r: RoleKey) => ROLES[r].tier === tier)

const teamColor = (role: RoleKey) => {
  const def = ROLES[role]
  if (def.team === 'wolf') return 'var(--blood)'
  return def.god ? 'var(--violet)' : 'var(--sage)'
}

const winText = computed(() =>
  game.options.winMode === 'side'
    ? '屠邊：狼人殺光所有「神職」或殺光所有「平民」就獲勝；好人把狼人全部票出就獲勝。'
    : '屠城：狼人要殺光所有好人才獲勝；好人把狼人全部票出就獲勝。',
)
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" to="/">← 回遊戲</RouterLink>
      <h1>角色與規則</h1>
      <p class="muted">給第一次玩的人：你只要記住自己那一行就夠了。</p>
    </header>

    <section v-for="tier in tiers" :key="tier.key" class="card spaced">
      <p class="eyebrow">{{ tier.label }}</p>
      <p class="tiny tier-note">{{ tier.note }}</p>
      <div v-for="role in byTier(tier.key)" :key="role" class="role">
        <b :style="{ color: teamColor(role) }">{{ ROLES[role].name }}</b>
        <p class="tiny">{{ ROLES[role].summary }}</p>
      </div>
    </section>

    <section class="card spaced">
      <p class="eyebrow">一局的流程</p>
      <p class="tiny">
        夜晚：守衛守人 → 狼人殺人 → 女巫用藥 → 預言家查驗。<br />
        白天：公布死訊 → 出局者遺言 → 輪流發言 → 投票放逐 → 進入下一夜。
      </p>
    </section>

    <section class="card spaced">
      <p class="eyebrow">怎麼樣算贏</p>
      <p class="tiny">{{ winText }}</p>
    </section>

    <section class="card spaced">
      <p class="eyebrow">新手常見誤會</p>
      <p class="tiny">
        ・被查驗成「好人」不代表是神職，平民也是好人。<br />
        ・女巫的解藥只能救當晚被狼人刀的人，不能救被投票出局的人。<br />
        ・獵人被女巫毒死時不能開槍。<br />
        ・守衛不能連續兩晚守同一個人。<br />
        ・白痴翻牌後仍然存活，但之後不能再投票。
      </p>
    </section>
  </main>
</template>

<style scoped>
.head {
  padding: 18px 0 6px;
}

.back {
  display: inline-block;
  margin-bottom: 14px;
  color: var(--muted);
  font-size: 14px;
  text-decoration: none;
}

.head h1 {
  font-size: 26px;
}

.head p {
  margin: 8px 0 0;
}

.spaced {
  margin-top: 14px;
}

.tier-note {
  margin: -4px 0 8px;
}

.role {
  padding: 12px 0;
  border-bottom: 1px solid var(--line-soft);
}

.role:last-child {
  border-bottom: 0;
}

.role p {
  margin: 4px 0 0;
}
</style>
