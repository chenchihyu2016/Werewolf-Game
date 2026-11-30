<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ROLES } from '../../game/roles'
import type { RoleKey } from '../../game/types'
import type { ClientMessage, RoomView } from '../../../worker/src/lobby'
import type { Action, GameView } from '../../../worker/src/engine'
import { useSpeech } from '../../composables/useSpeech'
import { useHowl } from '../../composables/useHowl'
import { useWakeLock } from '../../composables/useWakeLock'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'
import GameTabs from './GameTabs.vue'
import { t, toggleLocale } from '../../i18n'

const props = defineProps<{
  view: RoomView
  isHost: boolean
  storageSlot: string
  audio: { voice: number; music: number }
}>()
const emit = defineEmits<{ send: [msg: ClientMessage]; audio: [] }>()

const g = computed(() => props.view.game as GameView)
const p = computed(() => g.value.prompt)
const act = (a: Action) => emit('send', { t: 'act', a })
const nameOf = (id: number | null) => g.value.players.find((x) => x.id === id)?.name ?? '—'
const outside = (ids: number[]) =>
  g.value.players.filter((x) => !ids.includes(x.id)).map((x) => x.id)
const latest = computed(() => g.value.log[g.value.log.length - 1] ?? '')

const roleColor = (role: RoleKey) => {
  const def = ROLES[role]
  if (def.team === 'wolf') return 'var(--blood)'
  return def.god ? 'var(--violet)' : 'var(--sage)'
}

const label = computed(() => {
  const s = g.value.stage.k
  if (s === 'deal') return t('panel.deal')
  if (s === 'result') return t('top.result')
  if (s === 'night') return t('nightLabel', { n: g.value.night })
  return t('dayLabel', { n: g.value.night })
})

const now = ref(Date.now())
const clock = setInterval(() => (now.value = Date.now()), 500)
// ponytail: trusts the phone clock, add a server-time offset if phones drift
const remaining = computed(() =>
  g.value.deadline === null ? null : Math.max(0, Math.ceil((g.value.deadline - now.value) / 1000)),
)

const { say } = useSpeech()
const howl = useHowl()
const wakeLock = useWakeLock()
let spoken = g.value.log.length
watch(
  () => g.value.log.length,
  (len) => {
    g.value.log.slice(spoken, len).forEach((line) => say(line, props.audio.voice > 0))
    spoken = len
  },
)
watch(
  () => g.value.stage.k === 'night',
  (night) => {
    if (night) void howl.play(props.audio.music > 0, 'piano')
    else howl.fadeOut(4000)
  },
  { immediate: true },
)
onMounted(() => void wakeLock.request())
onBeforeUnmount(() => {
  clearInterval(clock)
  howl.stop()
  void wakeLock.release()
})

const needsAction = computed(() => {
  const x = p.value
  if (!x || g.value.acted) return false
  if (x.k === 'ready') return !x.done
  if (x.k === 'vote') return x.chosen === undefined
  return true
})

type Tab = 'game' | 'votes' | 'notes' | 'role' | 'roster'
const tab = ref<Tab>('game')
const tabs = computed(() => {
  const list: { key: Tab; label: string }[] = [
    { key: 'game', label: t('panel.game') + (needsAction.value ? ' ●' : '') },
    { key: 'votes', label: t('panel.votes') },
    { key: 'notes', label: t('tabs.notes') },
    { key: 'role', label: t('tabs.myRole') },
  ]
  if (g.value.observer && g.value.stage.k !== 'result')
    list.push({ key: 'roster', label: t('tabs.roster') })
  return list
})
watch(
  () => g.value.observer,
  (on) => {
    if (!on && tab.value === 'roster') tab.value = 'game'
  },
)

const NOTES_KEY = `werewolf:notes${props.storageSlot ? `:${props.storageSlot}` : ''}`
const gameKey = `${props.view.code}:${props.view.round}`
let saved = { key: gameKey, text: '' }
try {
  saved = JSON.parse(localStorage.getItem(NOTES_KEY) ?? 'null') ?? saved
} catch {}
const notes = ref(saved.text)
const askReset = ref(saved.key !== gameKey && saved.text.trim() !== '')
function saveNotes(key = gameKey) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ key, text: notes.value }))
  } catch {}
}
watch(notes, () => saveNotes(askReset.value ? saved.key : gameKey))
function resetNotes(clear: boolean) {
  if (clear) notes.value = ''
  askReset.value = false
  saveNotes()
}

const lovers = ref<number[]>([])
const witchSave = ref(false)
const witchPoison = ref<number | null>(null)
const eventSheet = ref<'none' | 'detonate' | 'duel'>('none')
const confirmEnd = ref(false)
watch(
  () => [g.value.stage.k, g.value.stage.step, g.value.night],
  () => {
    lovers.value = []
    witchSave.value = false
    witchPoison.value = null
    eventSheet.value = 'none'
  },
)

function pickLover(id: number) {
  lovers.value = lovers.value.includes(id)
    ? lovers.value.filter((x) => x !== id)
    : [...lovers.value, id].slice(-2)
}

const wolfLine = computed(() => {
  if (p.value?.k !== 'wolf') return ''
  return Object.entries(p.value.picks)
    .map(
      ([id, target]) =>
        `${nameOf(Number(id))} → ${target === null ? t('tabs.noKill') : nameOf(target)}`,
    )
    .join(t('list'))
})

function detonate(take: number | null) {
  eventSheet.value = 'none'
  act({ t: 'detonate', take })
}
</script>

<template>
  <header class="bar">
    <span class="phase" :class="g.stage.k">
      <span class="dot" />
      {{ label }}
    </span>
    <span v-if="remaining !== null" class="count">{{ $t('panel.seconds', { n: remaining }) }}</span>
    <span class="spacer" />
    <button class="icon" @click="toggleLocale()">{{ $t('switchLang') }}</button>
    <button class="icon" :class="{ on: audio.voice > 0 || audio.music > 0 }" @click="emit('audio')">
      {{ $t('top.volume') }}
    </button>
    <button
      v-if="isHost && g.stage.k !== 'result'"
      class="icon"
      @click="emit('send', { t: 'skip' })"
    >
      {{ $t('panel.skip') }}
    </button>
    <button v-if="isHost" class="icon warn" @click="confirmEnd = true">
      {{ $t('panel.end') }}
    </button>
  </header>

  <nav class="tabs">
    <button v-for="x in tabs" :key="x.key" :class="{ sel: tab === x.key }" @click="tab = x.key">
      {{ x.label }}
    </button>
  </nav>

  <GameTabs v-if="tab !== 'game'" v-model:notes="notes" :game="g" :tab="tab" />

  <div v-else class="stack">
    <section v-if="g.stage.k === 'deal'" class="card">
      <p class="muted no-m">{{ $t('panel.dealNote') }}</p>
      <button
        v-if="p?.k === 'ready'"
        class="btn primary spaced"
        :disabled="p.done"
        @click="act({ t: 'ready' })"
      >
        {{ p.done ? $t('panel.readyWait') : $t('panel.ready') }}
      </button>
    </section>

    <template v-else-if="g.stage.k === 'night'">
      <section class="card">
        <p class="script">{{ $t(latest) }}</p>
      </section>

      <section v-if="!g.me.alive" class="card">
        <p class="muted no-m">{{ $t('panel.deadQuiet') }}</p>
      </section>

      <section v-else-if="p && g.acted" class="card">
        <p class="muted no-m">
          {{ p.k === 'wolf' ? $t('panel.wolfLocked') : $t('panel.sent') }}
        </p>
        <p v-if="p.k === 'seer'" class="secret">
          {{ $t(g.me.secrets[g.me.secrets.length - 1] ?? '') }}
        </p>
      </section>

      <section v-else-if="p?.k === 'lovers'" class="card">
        <p class="eyebrow">{{ $t('night.cupidTitle') }}</p>
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(p.options)"
          :selected-ids="lovers"
          @pick="pickLover"
        />
        <button
          class="btn primary spaced"
          :disabled="lovers.length !== 2"
          @click="act({ t: 'lovers', ids: lovers })"
        >
          {{ $t('panel.confirmLink') }}
        </button>
      </section>

      <section v-else-if="p?.k === 'guard'" class="card">
        <p class="eyebrow">{{ $t('panel.guardTitle') }}</p>
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(p.options).concat(p.blocked ?? [])"
          @pick="act({ t: 'guard', target: $event })"
        />
        <p v-if="p.blocked !== null" class="tiny spaced">
          {{ $t('panel.lastGuard', { name: nameOf(p.blocked) }) }}
        </p>
        <button class="btn ghost spaced" @click="act({ t: 'guard', target: null })">
          {{ $t('night.noGuard') }}
        </button>
      </section>

      <section v-else-if="p?.k === 'wolf'" class="card">
        <p class="eyebrow">{{ $t('panel.wolfTitle') }}</p>
        <p class="tiny">{{ $t('panel.wolfNote') }}</p>
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(p.options)"
          :selected="p.picks[view.you] ?? null"
          @pick="act({ t: 'wolf', target: $event })"
        />
        <p v-if="wolfLine" class="tiny spaced">{{ $t('panel.picks', { picks: wolfLine }) }}</p>
        <button class="btn ghost spaced" @click="act({ t: 'wolf', target: null })">
          {{ $t('night.noKill') }}
        </button>
      </section>

      <section v-else-if="p?.k === 'charm'" class="card">
        <p class="eyebrow">{{ $t('panel.charmTitle') }}</p>
        <p class="tiny">{{ $t('panel.charmNote') }}</p>
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(p.options)"
          @pick="act({ t: 'charm', target: $event })"
        />
        <p v-if="p.current !== null" class="tiny spaced">
          {{ $t('panel.charmed', { name: nameOf(p.current) }) }}
        </p>
        <button class="btn ghost spaced" @click="act({ t: 'charm', target: null })">
          {{ $t('night.keepCharm') }}
        </button>
      </section>

      <section v-else-if="p?.k === 'witch'" class="card">
        <p class="eyebrow">{{ $t('night.antidote') }}</p>
        <p v-if="p.victim === null" class="muted">
          {{ p.canSave ? '' : $t('panel.noAntidote') }}
        </p>
        <template v-else>
          <p class="muted">
            {{ $t('night.victimBefore') }}<b class="blood">{{ nameOf(p.victim) }}</b
            >{{ $t('night.victimAfter') }}
          </p>
          <p v-if="!p.canSave" class="tiny blood">{{ $t('panel.cannotSave') }}</p>
          <div v-else class="btn-row">
            <button class="btn" :class="{ primary: witchSave }" @click="witchSave = true">
              {{ $t('night.useAntidote') }}
            </button>
            <button class="btn" :class="{ primary: !witchSave }" @click="witchSave = false">
              {{ $t('night.dontUse') }}
            </button>
          </div>
        </template>
        <p class="eyebrow spaced">{{ $t('night.poison') }}</p>
        <p v-if="!p.canPoison" class="muted no-m">{{ $t('err.poisonUsed') }}</p>
        <p v-else-if="witchSave && p.noDouble" class="muted no-m">{{ $t('panel.noDouble') }}</p>
        <template v-else>
          <PlayerGrid
            :players="g.players"
            :disabled-ids="outside(p.options)"
            :selected="witchPoison"
            @pick="witchPoison = witchPoison === $event ? null : $event"
          />
        </template>
        <button
          class="btn primary spaced"
          @click="
            act({
              t: 'witch',
              save: witchSave,
              poison: witchSave && p.noDouble ? null : witchPoison,
            })
          "
        >
          {{ $t('panel.confirm') }}
        </button>
      </section>

      <section v-else-if="p?.k === 'seer'" class="card">
        <p class="eyebrow">{{ $t('panel.seerTitle') }}</p>
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(p.options)"
          @pick="act({ t: 'seer', target: $event })"
        />
      </section>
    </template>

    <section v-else-if="g.stage.k === 'dawn' || g.stage.k === 'dusk'" class="card">
      <p class="script">{{ $t(latest) }}</p>
    </section>

    <section v-else-if="g.stage.k === 'hunter'" class="card">
      <template v-if="p?.k === 'shoot'">
        <p class="eyebrow">{{ $t('panel.shootTitle') }}</p>
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(p.options)"
          @pick="act({ t: 'shoot', target: $event })"
        />
        <button class="btn ghost spaced" @click="act({ t: 'shoot', target: null })">
          {{ $t('day.noShoot') }}
        </button>
      </template>
      <p v-else class="muted no-m">
        {{ $t('panel.waitHunter', { name: nameOf(g.stage.speaker) }) }}
      </p>
    </section>

    <section v-else-if="g.stage.k === 'lastWords' || g.stage.k === 'speech'" class="card">
      <p class="eyebrow">
        {{
          g.stage.k === 'lastWords'
            ? $t('panel.lastWords')
            : g.stage.pk
              ? $t('panel.pkSpeech')
              : $t('panel.speech')
        }}
      </p>
      <p class="speaker">{{ nameOf(g.stage.speaker) }}</p>
      <p v-if="g.stage.order.length" class="tiny order">
        <span v-for="id in g.stage.order" :key="id" :class="{ now: id === g.stage.speaker }">
          {{ nameOf(id) }}
        </span>
      </p>
      <button v-if="p?.k === 'speak'" class="btn primary spaced" @click="act({ t: 'done' })">
        {{ $t('panel.doneSpeaking') }}
      </button>
    </section>

    <section v-else-if="g.stage.k === 'vote'" class="card">
      <p class="eyebrow">{{ g.stage.pk ? $t('panel.pkVote') : $t('panel.vote') }}</p>
      <template v-if="p?.k === 'vote'">
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(p.options)"
          :selected="p.chosen ?? null"
          @pick="act({ t: 'vote', target: $event })"
        />
        <button
          class="btn ghost spaced"
          :class="{ chosen: p.chosen === null }"
          @click="act({ t: 'vote', target: null })"
        >
          {{ p.chosen === null ? $t('panel.abstained') : $t('tabs.abstain') }}
        </button>
      </template>
      <p v-else class="muted no-m">{{ $t('panel.noVote') }}</p>
      <p class="tiny spaced">
        {{ $t('panel.voted', { voted: g.stage.voted, voters: g.stage.voters }) }}
      </p>
    </section>

    <section v-else-if="g.stage.k === 'result'" class="result-panel">
      <p class="big" :class="g.winner === 'good' ? 'good' : 'wolf'">
        {{
          $t('result.wins', {
            side: `side.${g.winner === 'good' || g.winner === 'wolf' ? g.winner : 'lovers'}`,
          })
        }}
      </p>
      <p class="muted reason">{{ $t(g.winReason) }}</p>
      <div v-for="x in g.players" :key="x.id" class="line">
        <span class="seat">{{ x.seat }}</span>
        <span class="nm" :class="{ dead: !x.alive }">{{ x.name }}</span>
        <span v-if="x.role" :style="{ color: roleColor(x.role) }">{{
          $t(`roles.${x.role}.name`)
        }}</span>
      </div>
      <RouterLink class="btn ghost spaced" to="/rulings">{{ $t('nav.rulings') }}</RouterLink>
    </section>

    <div v-if="g.events.detonate || g.events.duel" class="btn-row">
      <button v-if="g.events.detonate" class="btn danger" @click="eventSheet = 'detonate'">
        {{ $t('panel.detonate') }}
      </button>
      <button v-if="g.events.duel" class="btn" @click="eventSheet = 'duel'">
        {{ $t('panel.duel') }}
      </button>
    </div>

    <section class="card">
      <p class="eyebrow">{{ $t('panel.log') }}</p>
      <p
        v-for="(line, i) in g.log.slice(-6).reverse()"
        :key="g.log.length - i"
        class="tiny logline"
      >
        {{ $t(line) }}
      </p>
    </section>

    <section class="card">
      <p class="eyebrow">{{ $t('panel.players') }}</p>
      <PlayerGrid :players="g.players" />
    </section>
  </div>

  <BottomBar v-if="isHost && g.stage.k === 'result'">
    <button class="btn primary" @click="emit('send', { t: 'again' })">
      {{ $t('panel.again') }}
    </button>
  </BottomBar>

  <div v-if="eventSheet !== 'none'" class="scrim" @click.self="eventSheet = 'none'">
    <div class="sheet">
      <template v-if="eventSheet === 'detonate' && g.events.detonate">
        <h2>{{ $t('panel.detonateAsk') }}</h2>
        <p class="tiny">{{ $t('day.detonateNote') }}</p>
        <template v-if="g.events.detonate.take">
          <p class="eyebrow spaced">{{ $t('day.takeWho') }}</p>
          <PlayerGrid
            :players="g.players"
            :disabled-ids="outside(g.events.detonate.take)"
            @pick="detonate($event)"
          />
        </template>
        <button class="btn danger spaced" @click="detonate(null)">
          {{ g.events.detonate.take ? $t('panel.detonateAlone') : $t('panel.detonateConfirm') }}
        </button>
      </template>
      <template v-else-if="eventSheet === 'duel' && g.events.duel">
        <h2>{{ $t('panel.duelAsk') }}</h2>
        <p class="tiny">{{ $t('panel.duelNote') }}</p>
        <PlayerGrid
          :players="g.players"
          :disabled-ids="outside(g.events.duel)"
          @pick="((eventSheet = 'none'), act({ t: 'duel', target: $event }))"
        />
      </template>
      <button class="btn ghost spaced" @click="eventSheet = 'none'">
        {{ $t('common.cancel') }}
      </button>
    </div>
  </div>

  <div v-if="askReset" class="scrim">
    <div class="sheet">
      <h2>{{ $t('panel.newGame') }}</h2>
      <p class="muted">{{ $t('panel.clearNotesAsk') }}</p>
      <div class="btn-row">
        <button class="btn ghost" @click="resetNotes(false)">{{ $t('panel.keep') }}</button>
        <button class="btn primary" @click="resetNotes(true)">{{ $t('panel.clear') }}</button>
      </div>
    </div>
  </div>

  <div v-if="confirmEnd" class="scrim" @click.self="confirmEnd = false">
    <div class="sheet">
      <h2>{{ $t('top.endTitle') }}</h2>
      <p class="muted">{{ $t('panel.endNote') }}</p>
      <div class="btn-row">
        <button class="btn ghost" @click="confirmEnd = false">{{ $t('common.cancel') }}</button>
        <button class="btn danger" @click="((confirmEnd = false), emit('send', { t: 'again' }))">
          {{ $t('top.endConfirm') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bar {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
  padding: 12px 0 10px;
  background: var(--ground);
}

.phase {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--serif);
  font-size: 17px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--gold);
}

.phase.night .dot {
  background: #6e7bc4;
}

.count {
  color: var(--faint);
  font-family: var(--mono);
  font-size: 13px;
}

.spacer {
  flex: 1;
}

.icon {
  padding: 7px 9px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--muted);
  font-size: 12.5px;
  white-space: nowrap;
}

.icon.on {
  border-color: var(--gold-dim);
  color: var(--gold);
}

.icon.warn {
  border-color: #5a2a30;
  color: var(--blood);
}

.tabs {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  margin-bottom: 14px;
}

.tabs button {
  flex: 1 0 auto;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
  white-space: nowrap;
}

.tabs button.sel {
  border-color: var(--gold);
  color: var(--gold);
}

.no-m {
  margin: 0;
}

.spaced {
  margin-top: 12px;
}

.blood {
  color: var(--blood);
}

.secret {
  margin: 8px 0 0;
  color: var(--gold);
  font-size: 14px;
}

.script {
  margin: 0;
  font-family: var(--serif);
  font-size: 21px;
  line-height: 1.5;
}

.speaker {
  margin: 4px 0 0;
  font-family: var(--serif);
  font-size: 32px;
  text-align: center;
}

.order {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
}

.order .now {
  color: var(--gold);
}

.chosen {
  border-color: var(--gold);
  color: var(--gold);
}

.reason {
  margin: 4px 0 12px;
}

.logline {
  margin: 4px 0 0;
}

.line {
  display: flex;
  gap: 10px;
  padding: 6px 0;
  text-align: left;
}

.line .seat {
  width: 2ch;
  color: var(--faint);
  font-family: var(--mono);
}

.line .nm {
  flex: 1;
}

.line .dead {
  opacity: 0.45;
  text-decoration: line-through;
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
</style>
