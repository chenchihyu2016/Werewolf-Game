<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useGameStore } from '../../stores/game'
import { useRecordsStore } from '../../stores/records'
import { ROLES } from '../../game/roles'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'

const game = useGameStore()
const records = useRecordsStore()

const title = computed(() => {
  if (game.winner === 'good') return '好人陣營獲勝'
  if (game.winner === 'wolf') return '狼人陣營獲勝'
  return '第三方獲勝'
})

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
      role: ROLES[mvp.role].name,
      winner: game.winner,
      at: Date.now(),
    })
  }
  game.backToSetup(true)
}
</script>

<template>
  <section class="result-panel">
    <p class="eyebrow">第 {{ game.round }} 局結束</p>
    <p class="big" :class="game.winner === 'good' ? 'good' : 'wolf'">{{ title }}</p>
    <p v-if="game.winReasonText" class="muted reason">{{ game.winReasonText }}</p>
  </section>

  <section class="card spaced">
    <p class="eyebrow">全員身分</p>
    <div v-for="p in game.players" :key="p.id" class="line">
      <span class="seat">{{ p.seat }}</span>
      <span class="nm" :class="{ dead: !p.alive }">{{ p.name }}</span>
      <span :style="{ color: teamColor(p.role) }">{{ ROLES[p.role].name }}</span>
    </div>
  </section>

  <section class="card spaced">
    <p class="eyebrow">選出本局 MVP</p>
    <p class="muted">由大家一起喊，法官點下去就好。</p>
    <PlayerGrid :players="game.players" :selected="game.mvpPick" @pick="game.setMvp" />
  </section>

  <div class="btn-row spaced">
    <RouterLink class="btn ghost" to="/records">查看紀錄</RouterLink>
    <RouterLink class="btn ghost" to="/rules">規則說明</RouterLink>
    <RouterLink class="btn ghost" to="/rulings">特殊規則</RouterLink>
  </div>

  <BottomBar>
    <button class="btn ghost back" @click="game.backToSetup(false)">回設定</button>
    <button class="btn primary" :disabled="game.mvpPick === null" @click="saveAndNext()">
      記錄並開下一局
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
