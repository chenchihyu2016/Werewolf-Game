<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useGameStore } from '../stores/game'
import { ROLES, ROLE_ORDER } from '../game/roles'
import type { RoleKey } from '../game/types'
import { t, tm } from '../i18n'

const game = useGameStore()

const tiers = ['core', 'advanced', 'expert'] as const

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
  t(game.options.winMode === 'side' ? 'rules.winSide' : 'rules.winAll'),
)

const backTo = (window.history.state?.back as string | undefined) ?? '/'
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" :to="backTo">{{ $t('nav.back') }}</RouterLink>
      <h1>{{ $t('nav.rules') }}</h1>
      <p class="muted">{{ $t('rules.intro') }}</p>
    </header>

    <section v-if="pinned" class="card spaced pinned-card">
      <p class="eyebrow">{{ $t('rules.myRole') }}</p>
      <div class="role pinned">
        <div class="role-head">
          <b :style="{ color: teamColor(pinned) }">{{ $t(`roles.${pinned}.name`) }}</b>
          <button class="pin on" :aria-pressed="true" @click="togglePin(pinned)">
            {{ $t('rules.unpin') }}
          </button>
        </div>
        <p class="tiny">{{ $t(`roles.${pinned}.summary`) }}</p>
        <p class="tiny strategy">
          <span>{{ $t('rules.strategy') }}</span
          >{{ $t(`roles.${pinned}.strategy`) }}
        </p>
      </div>
    </section>

    <section v-for="tier in tiers" :key="tier" class="card spaced">
      <p class="eyebrow">{{ $t(`rules.tier.${tier}`) }}</p>
      <p class="tiny tier-note">{{ $t(`rules.tierNote.${tier}`) }}</p>
      <div
        v-for="role in byTier(tier)"
        :key="role"
        class="role"
        :class="{ pinned: pinned === role }"
      >
        <div class="role-head">
          <b :style="{ color: teamColor(role) }">{{ $t(`roles.${role}.name`) }}</b>
          <button
            class="pin"
            :class="{ on: pinned === role }"
            :aria-pressed="pinned === role"
            @click="togglePin(role)"
          >
            {{ pinned === role ? $t('rules.pinned') : $t('rules.pin') }}
          </button>
        </div>
        <p class="tiny">{{ $t(`roles.${role}.summary`) }}</p>
        <p class="tiny strategy">
          <span>{{ $t('rules.strategy') }}</span
          >{{ $t(`roles.${role}.strategy`) }}
        </p>
      </div>
    </section>

    <RouterLink class="btn ghost spaced" to="/glossary">{{ $t('rules.glossaryLink') }}</RouterLink>

    <section class="card spaced">
      <p class="eyebrow">{{ $t('rules.flowTitle') }}</p>
      <p class="tiny">
        {{ $t('rules.flowNight') }}<br />
        {{ $t('rules.flowDay') }}
      </p>
    </section>

    <section class="card spaced">
      <p class="eyebrow">{{ $t('rules.winTitle') }}</p>
      <p class="tiny">{{ winText }}</p>
    </section>

    <section class="card spaced">
      <p class="eyebrow">{{ $t('rules.mythsTitle') }}</p>
      <p class="tiny">
        <template v-for="(myth, i) in tm<string[]>('rules.myths')" :key="i">
          <br v-if="i" />・{{ myth }}
        </template>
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
