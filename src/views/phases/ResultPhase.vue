<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useGameStore } from '../../stores/game'
import { useRecordsStore } from '../../stores/records'
import { ROLES } from '../../game/roles'
import BottomBar from '../../components/BottomBar.vue'
import { t } from '../../i18n'
import PlayerGrid from '../../components/PlayerGrid.vue'

const game = useGameStore()
const records = useRecordsStore()

const title = computed(() =>
  t('result.wins', {
    side: `side.${game.winner === 'good' || game.winner === 'wolf' ? game.winner : 'lovers'}`,
  }),
)

const teamColor = (role: keyof typeof ROLES) => {
  const def = ROLES[role]
  if (def.team === 'wolf') return 'var(--blood)'
  return def.god ? 'var(--violet)' : 'var(--sage)'
}

function saveAndNext() {
  const mvp = game.byId(game.mvpPick)
  if (mvp) {
    records.add({
      round: game.round,
      name: mvp.name,
      role: mvp.role,
      winner: game.winner,
      at: Date.now(),
    })
  }
  game.backToSetup(true)
}
</script>

<template>
  <section class="result-panel">
    <p class="eyebrow">{{ $t('result.roundOver', { n: game.round }) }}</p>
    <p class="big" :class="game.winner === 'good' ? 'good' : 'wolf'">{{ title }}</p>
    <p v-if="game.winReasonText" class="muted reason">{{ $t(game.winReasonText) }}</p>
  </section>

  <section class="card spaced">
    <p class="eyebrow">{{ $t('result.allRoles') }}</p>
    <div v-for="p in game.players" :key="p.id" class="line">
      <span class="seat">{{ p.seat }}</span>
      <span class="nm" :class="{ dead: !p.alive }">{{ p.name }}</span>
      <span :style="{ color: teamColor(p.role) }">{{ $t(`roles.${p.role}.name`) }}</span>
    </div>
  </section>

  <section class="card spaced">
    <p class="eyebrow">{{ $t('result.pickMvp') }}</p>
    <p class="muted">{{ $t('result.pickMvpNote') }}</p>
    <PlayerGrid :players="game.players" :selected="game.mvpPick" @pick="game.setMvp" />
  </section>

  <div class="btn-row spaced">
    <RouterLink class="btn ghost" to="/records">{{ $t('result.viewRecords') }}</RouterLink>
    <RouterLink class="btn ghost" to="/rules">{{ $t('result.rules') }}</RouterLink>
    <RouterLink class="btn ghost" to="/rulings">{{ $t('nav.rulings') }}</RouterLink>
  </div>

  <BottomBar>
    <button class="btn ghost back" @click="game.backToSetup(false)">
      {{ $t('result.backToSetup') }}
    </button>
    <button class="btn primary" :disabled="game.mvpPick === null" @click="saveAndNext()">
      {{ $t('result.saveNext') }}
    </button>
  </BottomBar>
</template>

<style scoped>
.spaced {
  margin-top: 14px;
}

.line {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--line-soft);
}

.line:last-child {
  border-bottom: 0;
}

.seat {
  width: 20px;
  color: var(--faint);
  font-family: var(--mono);
  font-size: 12px;
}

.nm {
  flex: 1;
  font-weight: 500;
}

.nm.dead {
  opacity: 0.5;
  text-decoration: line-through;
}
</style>
