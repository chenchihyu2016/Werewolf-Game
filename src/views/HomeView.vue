<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useGameStore } from '../stores/game'
import { createRoom } from '../composables/useRoom'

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
    error.value = `無法建立房間：${(e as Error).message}${
      import.meta.env.DEV ? '。本機開發時，請在另一個終端機執行 yarn dev:server。' : ''
    }`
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
    <div class="hero">
      <div class="moon" />
      <h1>狼人殺</h1>
      <p class="muted">一台裝置當法官，或每個人用自己的手機。</p>
    </div>

    <div class="stack">
      <section class="card">
        <p class="eyebrow">多人連線</p>
        <p class="tiny">每位玩家用自己的手機加入，只看得到自己的牌。也可以遠端一起玩。</p>
        <button class="btn primary spaced" :disabled="creating" @click="newRoom()">
          {{ creating ? '建立中…' : '開一場新的對局' }}
        </button>
        <div class="join">
          <input
            v-model="code"
            class="code"
            type="text"
            maxlength="4"
            placeholder="房號"
            aria-label="房號"
            autocapitalize="characters"
            @keydown.enter="joinRoom()"
          />
          <button class="btn" :disabled="!code.trim()" @click="joinRoom()">加入房間</button>
        </div>
        <p v-if="error" class="tiny warn">{{ error }}</p>
      </section>

      <section class="card">
        <p class="eyebrow">單機法官</p>
        <p class="tiny">現場一台裝置主持，語音帶流程、自動結算。</p>
        <RouterLink class="btn spaced" to="/judge">
          {{ game.phase === 'setup' ? '開始單機法官' : '繼續目前的單機對局' }}
        </RouterLink>
      </section>

      <div class="btn-row">
        <RouterLink class="btn ghost" to="/rules">角色與規則</RouterLink>
        <RouterLink class="btn ghost" to="/rulings">特殊規則</RouterLink>
      </div>
      <div class="btn-row">
        <RouterLink class="btn ghost" to="/glossary">專有名詞</RouterLink>
        <RouterLink class="btn ghost" to="/records">MVP 紀錄</RouterLink>
        <RouterLink class="btn ghost" to="/thanks">感謝誌</RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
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
