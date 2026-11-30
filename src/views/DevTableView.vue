<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MAX_PLAYERS, MIN_PLAYERS } from '../game/presets'
import { createRoom } from '../composables/useRoom'
import { t } from '../i18n'

const count = ref(8)
const code = ref('')
const error = ref('')
const seated = ref(0)
const bots = ref<boolean[]>([])
const zoom = ref(0.6)

async function newRoom() {
  error.value = ''
  code.value = ''
  seated.value = 0
  bots.value = Array.from({ length: count.value }, () => false)
  try {
    code.value = await createRoom()
  } catch (e) {
    error.value = t('dev.table.createFailed', { reason: t((e as Error).message) })
  }
}

const frameSrc = (i: number) =>
  `${location.pathname}#/room/${code.value}?as=${i}&name=P${i}${bots.value[i - 1] ? '&bot=1' : ''}`

function setAllBots(on: boolean) {
  bots.value = bots.value.map(() => on)
}

function onMessage(e: MessageEvent) {
  if (e.origin === location.origin && e.data?.t === 'seated') {
    seated.value = Math.max(seated.value, Number(e.data.slot))
  }
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  void newRoom()
})
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<template>
  <div class="table">
    <header class="controls">
      <b>{{ $t('dev.table.title') }}</b>
      <span v-if="code" class="code">{{ $t('dev.table.code', { code }) }}</span>
      <label>
        {{ $t('dev.table.players') }}
        <select v-model.number="count">
          <option v-for="n in MAX_PLAYERS - MIN_PLAYERS + 1" :key="n" :value="MIN_PLAYERS + n - 1">
            {{ MIN_PLAYERS + n - 1 }}
          </option>
        </select>
      </label>
      <button class="icon" @click="newRoom()">{{ $t('dev.table.newRoom') }}</button>
      <button class="icon" @click="setAllBots(true)">{{ $t('dev.table.allAuto') }}</button>
      <button class="icon" @click="setAllBots(false)">{{ $t('dev.table.allManual') }}</button>
      <label>
        {{ $t('dev.table.zoom') }}
        <input v-model.number="zoom" type="range" min="0.35" max="1" step="0.05" />
      </label>
      <span v-if="error" class="err">{{ error }}</span>
    </header>

    <div v-if="code" class="grid" :style="{ '--zoom': zoom }">
      <template v-for="i in bots.length" :key="i">
        <section v-if="i <= seated + 1" class="cell">
          <div class="cell-head">
            <span>P{{ i }}</span>
            <label>
              <input v-model="bots[i - 1]" type="checkbox" />
              {{ $t('dev.table.auto') }}
            </label>
          </div>
          <iframe :src="frameSrc(i)" :title="$t('dev.table.frame', { n: i })" />
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.table {
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-sizing: border-box;
  height: 100dvh;
  padding: 8px;
}

.controls {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  background: var(--ground);
  font-size: 13px;
}

.controls select {
  margin-left: 4px;
  background: var(--surface-2);
  color: var(--text);
}

.code {
  color: var(--gold);
  font-family: var(--mono);
}

.icon {
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--surface);
  color: var(--muted);
}

.err {
  color: var(--blood);
}

.grid {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: minmax(0, 1fr);
  gap: 8px;
  min-height: 0;
}

.cell {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.cell-head {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 12px;
}

.cell iframe {
  flex: 1;
  width: 100%;
  min-height: 0;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--ground);
  zoom: var(--zoom);
}
</style>
