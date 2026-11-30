<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { glossary } from '../game/glossary'

const backTo = (window.history.state?.back as string | undefined) ?? '/'
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" :to="backTo">{{ $t('nav.back') }}</RouterLink>
      <h1>{{ $t('glossaryPage.title') }}</h1>
      <p class="muted">{{ $t('glossaryPage.intro') }}</p>
    </header>

    <section v-for="group in glossary()" :key="group.label" class="card spaced">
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
