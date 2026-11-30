<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useRecordsStore } from '../stores/records'
import { ROLES } from '../game/roles'

const records = useRecordsStore()
const confirming = ref(false)

function clearAll() {
  records.clear()
  confirming.value = false
}

const backTo = (window.history.state?.back as string | undefined) ?? '/'
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" :to="backTo">{{ $t('nav.back') }}</RouterLink>
      <h1>{{ $t('nav.records') }}</h1>
    </header>

    <section v-if="records.list.length === 0" class="card">
      <p class="muted no-m">{{ $t('records.empty') }}</p>
    </section>

    <template v-else>
      <section class="card">
        <p class="eyebrow">{{ $t('records.session') }}</p>
        <p class="muted no-m">{{ $t('records.total', { n: records.list.length }) }}</p>
        <div class="board">
          <div v-for="row in records.leaderboard" :key="row.name" class="row">
            <span class="nm">{{ row.name }}</span>
            <span class="count">{{ $t('records.times', { n: row.count }) }}</span>
          </div>
        </div>
      </section>

      <section class="card spaced">
        <p class="eyebrow">{{ $t('records.perGame') }}</p>
        <div v-for="r in [...records.list].reverse()" :key="r.at" class="rec">
          <span class="g">{{ $t('top.round', { n: r.round }) }}</span>
          <span class="nm">{{ r.name }}</span>
          <span class="why">{{ r.role in ROLES ? $t(`roles.${r.role}.name`) : r.role }}</span>
        </div>
      </section>

      <section class="card spaced">
        <template v-if="!confirming">
          <button class="btn danger" @click="confirming = true">{{ $t('records.clear') }}</button>
        </template>
        <template v-else>
          <p class="muted">{{ $t('records.clearAsk', { n: records.list.length }) }}</p>
          <div class="btn-row">
            <button class="btn ghost" @click="confirming = false">{{ $t('common.cancel') }}</button>
            <button class="btn danger" @click="clearAll()">{{ $t('records.clearConfirm') }}</button>
          </div>
        </template>
        <p class="tiny spaced">{{ $t('records.storage') }}</p>
      </section>
    </template>
  </main>
</template>

<style scoped>
.head {
  padding: 18px 0 14px;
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

.no-m {
  margin: 0;
}

.spaced {
  margin-top: 14px;
}

.board {
  margin-top: 12px;
}

.row,
.rec {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line-soft);
}

.row:last-child,
.rec:last-child {
  border-bottom: 0;
}

.g {
  flex: 0 0 56px;
  color: var(--faint);
  font-family: var(--mono);
  font-size: 12px;
}

.nm {
  flex: 1;
  font-weight: 500;
}

.count,
.why {
  color: var(--muted);
  font-size: 13px;
}
</style>
