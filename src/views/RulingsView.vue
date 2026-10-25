<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { RULINGS } from '../game/rulings'

const backTo = (window.history.state?.back as string | undefined) ?? '/'
const query = ref('')

const groups = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return RULINGS
  return RULINGS.map((g) => ({
    ...g,
    items: g.items.filter((r) => `${g.label}${r.title}${r.body}`.toLowerCase().includes(q)),
  })).filter((g) => g.items.length > 0)
})
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" :to="backTo">← 上一頁</RouterLink>
      <h1>特殊規則</h1>
      <p class="muted">遊戲中遇到看不懂的判定就查這一頁。標示「預設」的規則可以在房間設定調整。</p>
      <input
        v-model="query"
        class="search"
        type="search"
        placeholder="搜尋，例如：丘比特、遺言、平票"
        aria-label="搜尋規則"
      />
    </header>

    <p v-if="groups.length === 0" class="muted spaced">找不到符合「{{ query }}」的規則。</p>

    <section v-for="group in groups" :key="group.label" class="card spaced">
      <p class="eyebrow">{{ group.label }}</p>
      <dl>
        <div v-for="r in group.items" :key="r.title" class="entry">
          <dt>{{ r.title }}</dt>
          <dd>{{ r.body }}</dd>
        </div>
      </dl>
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

.search {
  box-sizing: border-box;
  width: 100%;
  margin-top: 14px;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface-2);
  color: var(--text);
  font-size: 16px;
}

.spaced {
  margin-top: 14px;
}

.card .eyebrow {
  font-size: 12.5px;
}

dl {
  margin: 0;
}

.entry {
  padding: 15px 0;
  border-bottom: 1px solid var(--line-soft);
}

.entry:last-child {
  border-bottom: 0;
}

dt {
  color: var(--gold);
  font-family: var(--serif);
  font-size: 21px;
  letter-spacing: 0.02em;
}

dd {
  margin: 7px 0 0;
  color: var(--muted);
  font-size: 16px;
  line-height: 1.8;
}

@media (min-width: 420px) {
  .head h1 {
    font-size: 36px;
  }

  dt {
    font-size: 23px;
  }

  dd {
    font-size: 17px;
  }
}
</style>
