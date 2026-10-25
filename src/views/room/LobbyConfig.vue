<script setup lang="ts">
import { computed, ref } from 'vue'
import { ROLES, ROLE_ORDER } from '../../game/roles'
import { BOARDS, MIN_PLAYERS, TIER_LABEL, countsTotal } from '../../game/presets'
import type { GameOptions, RoleKey, SpeechMode } from '../../game/types'
import type { ClientMessage, RoomView } from '../../../worker/src/lobby'
import OptionToggle from '../../components/OptionToggle.vue'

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
    .map((r) => `${ROLES[r].name}×${props.view.counts[r]}`)
    .join('、'),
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

const speechModes: { value: SpeechMode; label: string }[] = [
  { value: 'none', label: '不計時' },
  { value: 'countdown', label: '倒數' },
  { value: 'stopwatch', label: '碼表' },
]

const limits: { key: 'nightSeconds' | 'voteSeconds'; label: string }[] = [
  { key: 'nightSeconds', label: '夜晚行動時限' },
  { key: 'voteSeconds', label: '投票時限' },
]

const toggles: { key: keyof GameOptions; title: string; desc: string }[] = [
  {
    key: 'sameGuardSameSaveDies',
    title: '同守同救則死亡',
    desc: '守衛守護與女巫解藥同時作用在同一人時，該玩家仍然死亡。',
  },
  {
    key: 'witchSelfSaveFirstNightOnly',
    title: '女巫僅首夜可自救',
    desc: '第二夜之後，女巫不能用解藥救自己。',
  },
  {
    key: 'witchNoDoubleSameNight',
    title: '女巫同夜不可雙藥',
    desc: '同一晚使用解藥後就不能再下毒。',
  },
  { key: 'hunterBlockedByPoison', title: '獵人被毒不可開槍', desc: '被女巫毒死時無法發動技能。' },
  {
    key: 'callDeadRoles',
    title: '已出局角色照常呼叫',
    desc: '即使該角色已出局，夜晚仍照流程念到他。',
  },
]
</script>

<template>
  <section class="card">
    <p class="eyebrow">板子</p>
    <p v-if="n < MIN_PLAYERS" class="tiny">
      至少要 {{ MIN_PLAYERS }} 人才能開局，目前 {{ n }} 人。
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
          <b>{{ b.label }}</b>
          <span class="tier">{{ TIER_LABEL[b.tier] }}</span>
        </button>
      </div>
      <div v-for="role in roles" :key="role" class="line">
        <span class="nm">{{ ROLES[role].name }}</span>
        <span class="stepper">
          <button :disabled="(view.counts[role] ?? 0) <= 0" @click="adjust(role, -1)">−</button>
          <span class="val">{{ view.counts[role] ?? 0 }}</span>
          <button @click="adjust(role, 1)">+</button>
        </span>
      </div>
      <button class="btn ghost more" @click="showAll = !showAll">
        {{ showAll ? '只顯示這局用到的角色' : '更多角色' }}
      </button>
    </template>
    <p v-else class="muted no-m">{{ summary || '主持人尚未選擇板子。' }}</p>
    <p v-if="n >= MIN_PLAYERS" class="tiny total" :class="{ warn: total !== n }">
      角色合計 {{ total }} / {{ n }} 人{{ total !== n ? '，數量不符無法開局' : '' }}
    </p>
  </section>

  <section v-if="isHost" class="card">
    <p class="eyebrow">規則</p>
    <OptionToggle
      title="屠邊獲勝"
      desc="狼人殺光所有神職、或殺光所有平民即獲勝。關閉則為屠城。"
      :model-value="view.options.winMode === 'side'"
      @update:model-value="setOption('winMode', $event ? 'side' : 'all')"
    />
    <OptionToggle
      v-for="t in toggles"
      :key="t.key"
      :title="t.title"
      :desc="t.desc"
      :model-value="view.options[t.key] as boolean"
      @update:model-value="setOption(t.key, $event)"
    />
    <div class="line">
      <span class="nm">神職最短秒數</span>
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
    <div v-for="t in limits" :key="t.key" class="line">
      <span class="nm">{{ t.label }}</span>
      <span class="stepper">
        <button
          :disabled="view.options[t.key] <= 0"
          @click="setOption(t.key, Math.max(0, view.options[t.key] - 15))"
        >
          −
        </button>
        <span class="val wide">{{ view.options[t.key] || '不限' }}</span>
        <button @click="setOption(t.key, Math.min(300, view.options[t.key] + 15))">+</button>
      </span>
    </div>
    <p class="tiny">
      時限以秒計。時間到時，沒操作的人視為放棄（投票算棄票）。不限時則等所有人操作，或由主持人強制下一步。
    </p>
    <div class="line">
      <span class="nm">發言計時</span>
      <div class="segmented">
        <button
          v-for="m in speechModes"
          :key="m.value"
          :class="{ sel: view.options.speechMode === m.value }"
          @click="setOption('speechMode', m.value)"
        >
          {{ m.label }}
        </button>
      </div>
    </div>
    <div v-if="view.options.speechMode === 'countdown'" class="line">
      <span class="nm">每人秒數</span>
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
