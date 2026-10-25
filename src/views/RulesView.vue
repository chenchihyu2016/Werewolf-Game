<script setup lang="ts">
import { computed, ref } from 'vue'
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

const PIN_KEY = 'werewolf-judge:pinned-role'
const pinned = ref<RoleKey | null>(null)
try {
  const saved = localStorage.getItem(PIN_KEY) as RoleKey | null
  if (saved && saved in ROLES) pinned.value = saved
} catch {}

function togglePin(role: RoleKey) {
  pinned.value = pinned.value === role ? null : role
  try {
    if (pinned.value) localStorage.setItem(PIN_KEY, pinned.value)
    else localStorage.removeItem(PIN_KEY)
  } catch {}
}

const winText = computed(() =>
  game.options.winMode === 'side'
    ? '屠邊：狼人殺光所有「神職」或殺光所有「平民」就獲勝；好人把狼人全部票出就獲勝。存活狼人數追平好人時，也算狼人獲勝。'
    : '屠城：狼人要殺光所有好人才獲勝；好人把狼人全部票出就獲勝。存活狼人數追平好人時，也算狼人獲勝。',
)

const backTo = (window.history.state?.back as string | undefined) ?? '/'
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" :to="backTo">← 返回</RouterLink>
      <h1>角色與規則</h1>
      <p class="muted">給第一次玩的人：你只要記住自己那一行就夠了。</p>
    </header>

    <section v-if="pinned" class="card spaced pinned-card">
      <p class="eyebrow">我的角色</p>
      <div class="role pinned">
        <div class="role-head">
          <b :style="{ color: teamColor(pinned) }">{{ ROLES[pinned].name }}</b>
          <button class="pin on" :aria-pressed="true" @click="togglePin(pinned)">取消釘選</button>
        </div>
        <p class="tiny">{{ ROLES[pinned].summary }}</p>
        <p class="tiny strategy"><span>建議打法</span>{{ ROLES[pinned].strategy }}</p>
      </div>
    </section>

    <section v-for="tier in tiers" :key="tier.key" class="card spaced">
      <p class="eyebrow">{{ tier.label }}</p>
      <p class="tiny tier-note">{{ tier.note }}</p>
      <div
        v-for="role in byTier(tier.key)"
        :key="role"
        class="role"
        :class="{ pinned: pinned === role }"
      >
        <div class="role-head">
          <b :style="{ color: teamColor(role) }">{{ ROLES[role].name }}</b>
          <button
            class="pin"
            :class="{ on: pinned === role }"
            :aria-pressed="pinned === role"
            @click="togglePin(role)"
          >
            {{ pinned === role ? '已釘選' : '釘選' }}
          </button>
        </div>
        <p class="tiny">{{ ROLES[role].summary }}</p>
        <p class="tiny strategy"><span>建議打法</span>{{ ROLES[role].strategy }}</p>
      </div>
    </section>

    <RouterLink class="btn ghost spaced" to="/glossary">專有名詞速查（倒鉤、衝鋒⋯）</RouterLink>

    <section class="card spaced">
      <p class="eyebrow">一局的流程</p>
      <p class="tiny">
        夜晚：守衛守人 → 狼人殺人 → 女巫用藥 → 預言家查驗。<br />
        白天：公布死訊 → 遺言（只有首夜死者）→ 輪流發言 → 投票放逐（放逐者有遺言）→ 進入下一夜。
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
  font-size: 15px;
  text-decoration: none;
}

.head h1 {
  font-size: 32px;
}

.head p {
  margin: 10px 0 0;
  font-size: 16px;
  line-height: 1.7;
}

.spaced {
  margin-top: 14px;
}

.card .eyebrow {
  font-size: 12.5px;
}

.card .tiny {
  color: var(--muted);
  font-size: 16px;
  line-height: 1.8;
}

.tier-note {
  margin: -4px 0 10px;
}

.role {
  padding: 16px 0;
  border-bottom: 1px solid var(--line-soft);
}

.role:last-child {
  border-bottom: 0;
}

.role.pinned {
  margin: 8px -10px;
  padding: 14px 10px;
  border: 2px solid var(--sage);
  border-radius: 12px;
}

.role-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.pin {
  flex-shrink: 0;
  padding: 6px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 13px;
}

.pin.on {
  border-color: var(--sage);
  color: var(--sage);
}

.pinned-card .role.pinned {
  margin: 0;
}

.role b {
  font-family: var(--serif);
  font-size: 21px;
  letter-spacing: 0.02em;
}

.role p {
  margin: 6px 0 0;
}

.strategy {
  padding: 10px 12px;
  border-left: 2px solid var(--gold-dim);
  border-radius: 0 6px 6px 0;
  background: var(--surface-2);
}

.strategy span {
  display: block;
  margin-bottom: 3px;
  color: var(--gold);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

@media (min-width: 420px) {
  .head h1 {
    font-size: 36px;
  }

  .card .tiny {
    font-size: 17px;
  }

  .role b {
    font-size: 23px;
  }
}
</style>
