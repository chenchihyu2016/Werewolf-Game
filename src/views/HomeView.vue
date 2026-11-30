<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useGameStore } from '../stores/game'
import { createRoom } from '../composables/useRoom'
import { t, toggleLocale } from '../i18n'

const router = useRouter()
const game = useGameStore()
const code = ref('')
const creating = ref(false)
const error = ref('')

async function newRoom() {
  creating.value = true
  error.value = ''
  try {
    await router.push(`/room/${await createRoom()}`)
  } catch (e) {
    error.value = t('home.createFailed', {
      reason: t((e as Error).message),
      hint: import.meta.env.DEV ? t('home.devHint') : '',
    })
  } finally {
    creating.value = false
  }
}

function joinRoom() {
  const c = code.value.trim().toUpperCase()
  if (c) void router.push(`/room/${c}`)
}
</script>

<template>
  <main class="app-shell">
    <button class="btn ghost lang" @click="toggleLocale()">
      {{ $t('switchLang') }}
    </button>
    <div class="hero">
      <div class="moon" />
      <h1>{{ $t('app.title') }}</h1>
      <p class="muted">{{ $t('home.tagline') }}</p>
    </div>

    <div class="stack">
      <section class="card">
        <p class="eyebrow">{{ $t('home.online') }}</p>
        <p class="tiny">{{ $t('home.onlineNote') }}</p>
        <button class="btn primary spaced" :disabled="creating" @click="newRoom()">
          {{ creating ? $t('home.creating') : $t('home.newRoom') }}
        </button>
        <div class="join">
          <input
            v-model="code"
            class="code"
            type="text"
            maxlength="4"
            :placeholder="$t('home.code')"
            :aria-label="$t('home.code')"
            autocapitalize="characters"
            @keydown.enter="joinRoom()"
          />
          <button class="btn" :disabled="!code.trim()" @click="joinRoom()">
            {{ $t('home.join') }}
          </button>
        </div>
        <p v-if="error" class="tiny warn">{{ error }}</p>
      </section>

      <section class="card">
        <p class="eyebrow">{{ $t('home.judge') }}</p>
        <p class="tiny">{{ $t('home.judgeNote') }}</p>
        <RouterLink class="btn spaced" to="/judge">
          {{ game.phase === 'setup' ? $t('home.startJudge') : $t('home.resumeJudge') }}
        </RouterLink>
      </section>

      <div class="btn-row">
        <RouterLink class="btn ghost" to="/rules">{{ $t('nav.rules') }}</RouterLink>
        <RouterLink class="btn ghost" to="/rulings">{{ $t('nav.rulings') }}</RouterLink>
      </div>
      <div class="btn-row">
        <RouterLink class="btn ghost" to="/glossary">{{ $t('nav.glossary') }}</RouterLink>
        <RouterLink class="btn ghost" to="/records">{{ $t('nav.records') }}</RouterLink>
        <RouterLink class="btn ghost" to="/thanks">{{ $t('nav.thanks') }}</RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
.lang {
  display: block;
  width: auto;
  margin-left: auto;
}

.hero {
  padding: 30px 0 20px;
  text-align: center;
}

.moon {
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 32%, #f6e3b4, #c9a05a 58%, #7a5e2c);
  box-shadow: 0 0 44px rgba(227, 177, 92, 0.28);
}

.hero h1 {
  font-size: 30px;
  letter-spacing: 0.06em;
}

.hero p {
  margin: 8px 0 0;
}

.spaced {
  margin-top: 12px;
}

.join {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.join .btn {
  flex: 1;
}

.code {
  width: 7.5em;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--text);
  font-family: var(--mono);
  font-size: 18px;
  letter-spacing: 0.2em;
  text-align: center;
  text-transform: uppercase;
}

.warn {
  margin: 8px 0 0;
  color: var(--blood);
}
</style>
