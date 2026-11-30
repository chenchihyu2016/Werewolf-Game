<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import QRCode from 'qrcode'
import { NAME_MAX } from '../../worker/src/lobby'
import { countsTotal, MIN_PLAYERS } from '../game/presets'
import { useRoom } from '../composables/useRoom'
import { setVoiceVolume, useSpeech } from '../composables/useSpeech'
import { setMusicVolume } from '../composables/useHowl'
import { t, toggleLocale } from '../i18n'
import BottomBar from '../components/BottomBar.vue'
import LobbyConfig from './room/LobbyConfig.vue'
import GamePanel from './room/GamePanel.vue'

const route = useRoute()
const code = String(route.params.code).toUpperCase()
const slot = String(route.query.as ?? '')
const { view, error, connected, gone, send, join } = useRoom(
  code,
  slot,
  () => route.query.bot === '1',
)

const AUDIO_KEY = `werewolf:mp-volume${slot ? `:${slot}` : ''}`
function loadAudio() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUDIO_KEY) ?? 'null')
    if (saved) return saved as { voice: number; music: number }
  } catch {}
  return { voice: 100, music: 50 }
}
const audio = ref(loadAudio())
const audioOpen = ref(false)
watch(
  audio,
  (a) => {
    setVoiceVolume(a.voice)
    setMusicVolume(a.music)
    try {
      localStorage.setItem(AUDIO_KEY, JSON.stringify(a))
    } catch {}
  },
  { deep: true, immediate: true },
)

const { say } = useSpeech()

const name = ref(String(route.query.name ?? ''))
if (route.query.name !== undefined) join(name.value)

const isHost = computed(() => !!view.value && view.value.hostId === view.value.you)
const canStart = computed(
  () =>
    !!view.value &&
    view.value.seats.length >= MIN_PLAYERS &&
    countsTotal(view.value.counts) === view.value.seats.length,
)

const lanIp = import.meta.env.VITE_LAN_IP
const origin =
  import.meta.env.DEV && lanIp && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? `${location.protocol}//${lanIp}:${location.port}`
    : location.origin
const joinUrl = `${origin}${location.pathname}#/room/${code}`
const qr = ref('')
QRCode.toDataURL(joinUrl, { margin: 1, width: 360, color: { dark: '#eceaf4', light: '#0000' } })
  .then((url) => (qr.value = url))
  .catch(() => {})

watch(
  () => view.value?.you,
  (you) => {
    if (you !== undefined && window.parent !== window) {
      window.parent.postMessage({ t: 'seated', slot }, location.origin)
    }
  },
)

const order = ref<number[]>([])
const dragFrom = ref<number | null>(null)
const seats = computed(() => {
  const list = view.value?.seats ?? []
  if (dragFrom.value === null) return list
  return order.value.map((id) => list.find((s) => s.id === id)!).filter(Boolean)
})

function startDrag(i: number, e: PointerEvent) {
  order.value = (view.value?.seats ?? []).map((s) => s.id)
  dragFrom.value = i
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}

function dragOver(e: PointerEvent) {
  if (dragFrom.value === null) return
  const seat = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-seat]')
  if (!seat) return
  const to = Number(seat.dataset.seat)
  if (to === dragFrom.value) return
  const list = [...order.value]
  list.splice(to, 0, ...list.splice(dragFrom.value, 1))
  order.value = list
  dragFrom.value = to
}

function rename(e: Event) {
  send({ t: 'rename', name: (e.target as HTMLInputElement).value, fallback: t('namePrefix') })
}

function endDrag() {
  if (dragFrom.value === null) return
  dragFrom.value = null
  send({ t: 'seat', order: order.value })
}
</script>

<template>
  <main v-if="view?.game" class="app-shell">
    <GamePanel
      :view="view"
      :is-host="isHost"
      :storage-slot="slot"
      :audio="audio"
      @send="send"
      @audio="audioOpen = true"
    />
    <p v-if="!connected" class="tiny warn">{{ $t('room.reconnecting') }}</p>
    <p v-if="error" class="tiny warn">{{ $t(error) }}</p>
  </main>

  <main v-else class="app-shell">
    <header class="head">
      <p class="eyebrow">{{ $t('home.code') }}</p>
      <h1 class="code">{{ code }}</h1>
      <button v-if="view" class="btn ghost spaced" @click="audioOpen = true">
        {{ $t('room.volume', { voice: audio.voice, music: audio.music }) }}
      </button>
      <button class="btn ghost spaced" @click="toggleLocale()">{{ $t('switchLang') }}</button>
      <p v-if="!connected && !gone" class="tiny warn">{{ $t('room.reconnecting') }}</p>
    </header>

    <section v-if="gone" class="card">
      <p class="muted">{{ error ? $t(error) : $t('room.gone') }}</p>
      <RouterLink class="btn spaced" to="/">{{ $t('room.home') }}</RouterLink>
    </section>

    <section v-else-if="!view" class="card">
      <p class="eyebrow">{{ $t('home.join') }}</p>
      <input
        v-model="name"
        class="name"
        type="text"
        :maxlength="NAME_MAX"
        :placeholder="$t('room.yourName')"
        :aria-label="$t('room.yourName')"
        @keydown.enter="!$event.isComposing && join(name)"
      />
      <p v-if="error" class="tiny warn">{{ $t(error) }}</p>
      <button class="btn primary spaced" :disabled="!connected" @click="join(name)">
        {{ $t('room.join') }}
      </button>
    </section>

    <section v-else-if="isHost" class="card invite">
      <img v-if="qr" class="qr" :src="qr" :alt="$t('room.qrAlt')" />
      <p class="tiny">{{ $t('room.qrNote', { code }) }}</p>
    </section>

    <section v-if="view" class="card">
      <p class="eyebrow">{{ $t('room.players', { n: view.seats.length }) }}</p>
      <p v-if="isHost" class="tiny note">{{ $t('room.hostNote') }}</p>
      <div class="seats">
        <div
          v-for="(s, i) in seats"
          :key="s.id"
          class="seat"
          :class="{ dragging: dragFrom === i, off: !s.online }"
          :data-seat="i"
        >
          <span class="no">{{ i + 1 }}</span>
          <span class="nm">
            <input
              v-if="s.id === view.you"
              class="rename"
              type="text"
              :value="s.name"
              :maxlength="NAME_MAX"
              :aria-label="$t('room.yourName')"
              @change="rename"
            />
            <template v-else>{{ s.name }}</template>
            <span v-if="s.id === view.you" class="tag">{{ $t('room.you') }}</span>
            <span v-if="s.id === view.hostId" class="tag host">{{ $t('room.host') }}</span>
          </span>
          <span v-if="!s.online" class="tiny">{{ $t('room.offline') }}</span>
          <template v-if="isHost">
            <button
              v-if="s.id !== view.you && s.online"
              class="pass"
              @click="send({ t: 'host', id: s.id })"
            >
              {{ $t('room.makeHost') }}
            </button>
            <button
              v-if="s.id !== view.you"
              class="kick"
              :aria-label="$t('room.remove', { name: s.name })"
              @click="send({ t: 'kick', id: s.id })"
            >
              ×
            </button>
            <!-- ponytail: pointer-only reorder, add arrow-key moves if keyboard users need it -->
            <span
              class="grip"
              aria-hidden="true"
              @pointerdown="startDrag(i, $event)"
              @pointermove="dragOver"
              @pointerup="endDrag"
              @pointercancel="endDrag"
            >
              ≡
            </span>
          </template>
        </div>
      </div>
      <p v-if="error" class="tiny warn">{{ $t(error) }}</p>
    </section>

    <div v-if="view" class="config">
      <LobbyConfig :view="view" :is-host="isHost" @send="send" />
    </div>

    <BottomBar v-if="view">
      <button v-if="isHost" class="btn primary" :disabled="!canStart" @click="send({ t: 'start' })">
        {{ $t('setup.start', { n: view.round }) }}
      </button>
      <p v-else class="tiny wait">{{ $t('room.waitHost') }}</p>
    </BottomBar>
  </main>

  <div v-if="audioOpen" class="scrim" @click.self="audioOpen = false">
    <div class="sheet">
      <h2>{{ $t('room.phoneVolume') }}</h2>
      <p class="tiny">{{ $t('room.phoneVolumeNote') }}</p>
      <label class="vol">
        <span>{{ $t('top.voice') }}</span>
        <input v-model.number="audio.voice" type="range" min="0" max="100" step="5" />
        <span class="num">{{ audio.voice }}</span>
      </label>
      <label class="vol">
        <span>{{ $t('top.music') }}</span>
        <input v-model.number="audio.music" type="range" min="0" max="100" step="5" />
        <span class="num">{{ audio.music }}</span>
      </label>
      <div class="btn-row">
        <button class="btn ghost" @click="say('step.open.open', audio.voice > 0)">
          {{ $t('room.testVoice') }}
        </button>
        <button class="btn" @click="audioOpen = false">{{ $t('common.done') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.head {
  padding: 22px 0 14px;
  text-align: center;
}

.code {
  font-family: var(--mono);
  font-size: 40px;
  letter-spacing: 0.2em;
}

.spaced {
  margin-top: 12px;
}

.invite {
  margin-bottom: 14px;
  text-align: center;
}

.qr {
  width: 180px;
  margin: 0 auto 8px;
}

.config {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 14px;
}

.warn {
  margin: 8px 0 0;
  color: var(--blood);
}

.note {
  margin: -4px 0 12px;
}

.name {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text);
  font-family: inherit;
  font-size: 16px;
}

.seats {
  display: grid;
  gap: 8px;
}

.seat {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
}

.seat.dragging {
  border-color: var(--gold);
}

.seat.off .nm {
  opacity: 0.5;
}

.seat .no {
  width: 2ch;
  color: var(--faint);
  font-family: var(--mono);
  font-size: 13px;
  text-align: right;
}

.seat .nm {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tag {
  margin-left: 6px;
  padding: 1px 7px;
  border: 1px solid var(--line);
  border-radius: 20px;
  color: var(--faint);
  font-size: 11px;
}

.tag.host {
  border-color: var(--gold-dim);
  color: var(--gold);
}

.kick {
  padding: 2px 8px;
  border: 0;
  background: transparent;
  color: var(--faint);
  font-size: 18px;
}

.rename {
  width: 11em;
  max-width: 60%;
  padding: 4px 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
  font-family: inherit;
  font-size: 16px;
}

.pass {
  padding: 2px 8px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: transparent;
  color: var(--muted);
  font-size: 11px;
}

.grip {
  padding: 4px 6px;
  color: var(--faint);
  font-size: 20px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.wait {
  width: 100%;
  margin: 0;
  text-align: center;
}

.scrim {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(5, 6, 12, 0.78);
}

.sheet {
  width: 100%;
  max-width: 600px;
  max-height: 86vh;
  overflow-y: auto;
  padding: 22px 18px;
  padding-bottom: calc(22px + env(safe-area-inset-bottom, 0px));
  border: 1px solid var(--line);
  border-bottom: 0;
  border-radius: 18px 18px 0 0;
  background: var(--surface);
}

.sheet h2 {
  margin-bottom: 10px;
  font-size: 21px;
}

.vol {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 14px 0;
}

.vol input {
  flex: 1;
  accent-color: var(--gold);
}

.num {
  width: 3ch;
  font-family: var(--mono);
  text-align: right;
}
</style>
