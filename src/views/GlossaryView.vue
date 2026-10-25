<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { GLOSSARY } from '../game/glossary'

const backTo = (window.history.state?.back as string | undefined) ?? '/'
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" :to="backTo">← 返回</RouterLink>
      <h1>專有名詞速查</h1>
      <p class="muted">
        聽到聽不懂的詞就翻這一頁。各地打法用語略有差異，這裡採台灣線下場最常聽到的說法。
      </p>
    </header>

    <section v-for="group in GLOSSARY" :key="group.label" class="card spaced">
      <p class="eyebrow">{{ group.label }}</p>
      <p class="tiny group-note">{{ group.note }}</p>
      <dl>
        <div v-for="t in group.terms" :key="t.term" class="entry">
          <dt>{{ t.term }}</dt>
          <dd>
            {{ t.def }}
            <span v-if="t.example" class="example">{{ t.example }}</span>
          </dd>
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

.spaced {
  margin-top: 14px;
}

.card .eyebrow {
  font-size: 12.5px;
}

.group-note {
  margin: -4px 0 6px;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.7;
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

.example {
  display: block;
  margin-top: 8px;
  padding-left: 12px;
  border-left: 2px solid var(--line);
  color: var(--faint);
  font-size: 15px;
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
