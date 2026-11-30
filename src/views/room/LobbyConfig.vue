<script setup lang="ts">
import { computed, ref } from 'vue'
import { ROLE_ORDER } from '../../game/roles'
import { BOARDS, MIN_PLAYERS, countsTotal } from '../../game/presets'
import type { GameOptions, RoleKey, SpeechMode } from '../../game/types'
import type { ClientMessage, RoomView } from '../../../worker/src/lobby'
import OptionToggle from '../../components/OptionToggle.vue'
import { t } from '../../i18n'

const props = defineProps<{ view: RoomView; isHost: boolean }>()
const emit = defineEmits<{ send: [msg: ClientMessage] }>()

const showAll = ref(false)
const n = computed(() => props.view.seats.length)
const boards = computed(() => BOARDS[n.value] ?? [])
const total = computed(() => countsTotal(props.view.counts))
const roles = computed(() =>
  ROLE_ORDER.filter((r) => showAll.value || (props.view.counts[r] ?? 0) > 0),
)
const summary = computed(() =>
  ROLE_ORDER.filter((r) => (props.view.counts[r] ?? 0) > 0)
    .map((r) => `${t(`roles.${r}.name`)}×${props.view.counts[r]}`)
    .join(t('list')),
)

function push(
  boardId: string,
  counts: Partial<Record<RoleKey, number>>,
  options: Partial<GameOptions> = {},
) {
  emit('send', { t: 'config', boardId, counts, options: { ...props.view.options, ...options } })
}

function applyBoard(id: string) {
  const board = boards.value.find((b) => b.id === id)
  if (board) push(id, { ...board.counts })
}

function adjust(role: RoleKey, delta: number) {
  const next = Math.max(0, (props.view.counts[role] ?? 0) + delta)
  push('custom', { ...props.view.counts, [role]: next })
}

function setOption<K extends keyof GameOptions>(key: K, value: GameOptions[K]) {
  push(props.view.boardId, props.view.counts, { [key]: value })
}

const speechModes: SpeechMode[] = ['none', 'countdown', 'stopwatch']
const limits = ['nightSeconds', 'voteSeconds'] as const
const toggles: (keyof GameOptions)[] = [
  'sameGuardSameSaveDies',
  'witchSelfSaveFirstNightOnly',
  'witchNoDoubleSameNight',
  'hunterBlockedByPoison',
  'callDeadRoles',
]
const toggleDesc = (key: keyof GameOptions) =>
  key === 'callDeadRoles' ? 'opt.callDeadRoles.descShort' : `opt.${key}.desc`
</script>

<template>
  <section class="card">
    <p class="eyebrow">{{ $t('lobby.board') }}</p>
    <p v-if="n < MIN_PLAYERS" class="tiny">
      {{ $t('lobby.needPlayers', { min: MIN_PLAYERS, n }) }}
    </p>
    <template v-else-if="isHost">
      <div class="boards">
        <button
          v-for="b in boards"
          :key="b.id"
          class="board"
          :class="{ sel: b.id === view.boardId }"
          @click="applyBoard(b.id)"
        >
          <b>{{ $t(`boards.${b.id}.label`) }}</b>
          <span class="tier">{{ $t(`tier.${b.tier}`) }}</span>
        </button>
      </div>
      <div v-for="role in roles" :key="role" class="line">
        <span class="nm">{{ $t(`roles.${role}.name`) }}</span>
        <span class="stepper">
          <button :disabled="(view.counts[role] ?? 0) <= 0" @click="adjust(role, -1)">−</button>
          <span class="val">{{ view.counts[role] ?? 0 }}</span>
          <button @click="adjust(role, 1)">+</button>
        </span>
      </div>
      <button class="btn ghost more" @click="showAll = !showAll">
        {{ showAll ? $t('setup.usedOnly') : $t('lobby.moreRoles') }}
      </button>
    </template>
    <p v-else class="muted no-m">{{ summary || $t('lobby.noBoard') }}</p>
    <p v-if="n >= MIN_PLAYERS" class="tiny total" :class="{ warn: total !== n }">
      {{ $t('lobby.total', { total, n }) }}{{ total !== n ? $t('lobby.mismatch') : '' }}
    </p>
  </section>

  <section v-if="isHost" class="card">
    <p class="eyebrow">{{ $t('lobby.rules') }}</p>
    <OptionToggle
      :title="$t('opt.winMode.title')"
      :desc="$t('opt.winMode.descShort')"
      :model-value="view.options.winMode === 'side'"
      @update:model-value="setOption('winMode', $event ? 'side' : 'all')"
    />
    <OptionToggle
      v-for="key in toggles"
      :key="key"
      :title="$t(`opt.${key}.title`)"
      :desc="$t(toggleDesc(key))"
      :model-value="view.options[key] as boolean"
      @update:model-value="setOption(key, $event)"
    />
    <div class="line">
      <span class="nm">{{ $t('opt.godMinSeconds.title') }}</span>
      <span class="stepper">
        <button @click="setOption('godMinSeconds', Math.max(10, view.options.godMinSeconds - 1))">
          −
        </button>
        <span class="val">{{ view.options.godMinSeconds }}</span>
        <button @click="setOption('godMinSeconds', Math.min(30, view.options.godMinSeconds + 1))">
          +
        </button>
      </span>
    </div>
    <div v-for="key in limits" :key="key" class="line">
      <span class="nm">{{ $t(`opt.${key}`) }}</span>
      <span class="stepper">
        <button
          :disabled="view.options[key] <= 0"
          @click="setOption(key, Math.max(0, view.options[key] - 15))"
        >
          −
        </button>
        <span class="val wide">{{ view.options[key] || $t('lobby.noLimit') }}</span>
        <button @click="setOption(key, Math.min(300, view.options[key] + 15))">+</button>
      </span>
    </div>
    <p class="tiny">{{ $t('lobby.limitNote') }}</p>
    <div class="line">
      <span class="nm">{{ $t('opt.speechMode.title') }}</span>
      <div class="segmented">
        <button
          v-for="m in speechModes"
          :key="m"
          :class="{ sel: view.options.speechMode === m }"
          @click="setOption('speechMode', m)"
        >
          {{ $t(`opt.speechMode.${m}`) }}
        </button>
      </div>
    </div>
    <div v-if="view.options.speechMode === 'countdown'" class="line">
      <span class="nm">{{ $t('opt.speechSeconds') }}</span>
      <span class="stepper">
        <button @click="setOption('speechSeconds', Math.max(30, view.options.speechSeconds - 15))">
          −
        </button>
        <span class="val wide">{{ view.options.speechSeconds }}</span>
        <button @click="setOption('speechSeconds', Math.min(240, view.options.speechSeconds + 15))">
          +
        </button>
      </span>
    </div>
  </section>
</template>

<style scoped>
.no-m {
  margin: 0;
}

.boards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 8px;
  margin-bottom: 8px;
}

.board {
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface-2);
  text-align: left;
}

.board.sel {
  border-color: var(--gold);
}

.board b {
  display: block;
  font-size: 14px;
  font-weight: 500;
}

.board .tier {
  color: var(--faint);
  font-size: 12px;
}

.line {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid var(--line-soft);
}

.line .nm {
  flex: 1;
}

.stepper {
  display: flex;
  align-items: center;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 9px;
}

.stepper button {
  width: 34px;
  height: 32px;
  border: 0;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 17px;
}

.stepper button:disabled {
  opacity: 0.3;
}

.stepper .val {
  width: 34px;
  font-family: var(--mono);
  text-align: center;
}

.stepper .val.wide {
  width: 46px;
}

.segmented {
  display: flex;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 9px;
}

.segmented button {
  padding: 7px 11px;
  border: 0;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 13px;
}

.segmented button.sel {
  background: var(--gold);
  color: #1a1405;
  font-weight: 700;
}

.more {
  margin-top: 10px;
  padding: 10px;
  font-size: 13.5px;
}

.total {
  margin: 10px 0 0;
}

.warn {
  color: var(--blood);
}
</style>
