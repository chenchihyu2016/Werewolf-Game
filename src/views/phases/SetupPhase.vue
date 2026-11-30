<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useGameStore } from '../../stores/game'
import { ROLES, ROLE_ORDER } from '../../game/roles'
import { MAX_PLAYERS, MIN_PLAYERS } from '../../game/presets'
import type { NightSound, RoleKey, SpeechMode } from '../../game/types'
import BottomBar from '../../components/BottomBar.vue'
import OptionToggle from '../../components/OptionToggle.vue'
import { useSpeech, voices } from '../../composables/useSpeech'

const game = useGameStore()
const showAllRoles = ref(false)
const { sayNow } = useSpeech()

function previewVoice() {
  sayNow(['step.open.open', 'step.open.wolf'], true)
}

const counts = Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => MIN_PLAYERS + i)

// 依套用板子當下的人數排序，而不是即時人數：按 +/− 時列會跳位，手指會按到別的角色
const orderBasis = ref({ ...game.counts })
watch(
  () => game.boardId,
  (id) => {
    if (id !== 'custom') orderBasis.value = { ...game.counts }
  },
)

const visibleRoles = computed<RoleKey[]>(() =>
  (showAllRoles.value
    ? [...ROLE_ORDER]
    : ROLE_ORDER.filter((r) => (game.counts[r] ?? 0) > 0 || ROLES[r].tier === 'core')
  ).sort((a, b) => (orderBasis.value[b] ?? 0) - (orderBasis.value[a] ?? 0)),
)

const wolfCount = computed(() =>
  ROLE_ORDER.reduce((n, r) => (ROLES[r].team === 'wolf' ? n + (game.counts[r] ?? 0) : n), 0),
)
const godCount = computed(() =>
  ROLE_ORDER.reduce((n, r) => (ROLES[r].god ? n + (game.counts[r] ?? 0) : n), 0),
)

const activeBoard = computed(() => game.boardsForCount.find((b) => b.id === game.boardId))

const speechModes: SpeechMode[] = ['none', 'countdown', 'stopwatch']
const nightSounds: NightSound[] = ['howl', 'piano', 'snowfall']

const dragFrom = ref<number | null>(null)

function startDrag(i: number, e: PointerEvent) {
  dragFrom.value = i
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}

function dragOver(e: PointerEvent) {
  if (dragFrom.value === null) return
  const seat = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-seat]')
  if (!seat) return
  const to = Number(seat.dataset.seat)
  if (to === dragFrom.value) return
  const list = [...game.names]
  list.splice(to, 0, ...list.splice(dragFrom.value, 1))
  game.setNames(list)
  dragFrom.value = to
}

const teamTag = (role: RoleKey) => {
  const def = ROLES[role]
  if (def.team === 'wolf') return { text: 'tag.wolf', color: 'var(--blood)', border: '#5a2a30' }
  if (def.god) return { text: 'tag.god', color: 'var(--violet)', border: '#3c3468' }
  return { text: 'tag.villager', color: 'var(--faint)', border: 'var(--line)' }
}
</script>

<template>
  <div class="stack">
    <div class="hero">
      <div class="moon" />
      <h1>{{ $t('setup.title') }}</h1>
      <p class="muted">{{ $t('setup.tagline') }}</p>
    </div>

    <section class="card">
      <p class="eyebrow">{{ $t('setup.s1') }}</p>
      <div class="count-grid">
        <button
          v-for="n in counts"
          :key="n"
          class="chip"
          :class="{ sel: n === game.playerCount }"
          @click="game.setPlayerCount(n)"
        >
          {{ n }}
        </button>
      </div>
    </section>

    <section class="card">
      <p class="eyebrow">{{ $t('setup.s2') }}</p>
      <div class="boards">
        <button
          v-for="b in game.boardsForCount"
          :key="b.id"
          class="board"
          :class="{ sel: b.id === game.boardId }"
          @click="game.applyBoard(b.id)"
        >
          <b>{{ $t(`boards.${b.id}.label`) }}</b>
          <span class="tier" :class="b.tier">{{ $t(`tier.${b.tier}`) }}</span>
        </button>
        <button class="board" :class="{ sel: game.boardId === 'custom' }" disabled>
          <b>{{ $t('setup.custom') }}</b>
          <span class="tier">{{ $t('setup.customNote') }}</span>
        </button>
      </div>
      <p v-if="activeBoard" class="tiny board-note">{{ $t(`boards.${activeBoard.id}.note`) }}</p>
    </section>

    <section class="card">
      <p class="eyebrow side-head">
        {{ $t('setup.s3') }}
        <span class="side-count">
          <b class="blood">{{ $t('tag.wolf') }} {{ wolfCount }}</b> ／ {{ $t('tag.god') }}
          {{ godCount }}＋{{ $t('tag.villager') }}
          {{ game.total - wolfCount - godCount }}
        </span>
      </p>
      <div v-for="role in visibleRoles" :key="role" class="roleline">
        <span class="nm">{{ $t(`roles.${role}.name`) }}</span>
        <span
          class="tag"
          :style="{ color: teamTag(role).color, borderColor: teamTag(role).border }"
        >
          {{ $t(teamTag(role).text) }}
        </span>
        <span class="stepper">
          <button :disabled="(game.counts[role] ?? 0) <= 0" @click="game.adjustRole(role, -1)">
            −
          </button>
          <span class="val">{{ game.counts[role] ?? 0 }}</span>
          <button @click="game.adjustRole(role, 1)">+</button>
        </span>
      </div>

      <button class="btn ghost more" @click="showAllRoles = !showAllRoles">
        {{ showAllRoles ? $t('setup.usedOnly') : $t('setup.moreRoles', { n: ROLE_ORDER.length }) }}
      </button>

      <hr class="sep" />
      <div class="totals">
        <span class="muted">
          {{ $t('setup.total') }}
          <b :style="{ color: game.boardValid ? 'var(--sage)' : 'var(--blood)' }">
            {{ game.total }}
          </b>
          / {{ $t('setup.players', { n: game.playerCount }) }}
        </span>
        <button class="icon" @click="game.applyBoard(game.boardsForCount[0].id)">
          {{ $t('setup.resetBoard') }}
        </button>
      </div>
      <p v-if="!game.boardValid" class="tiny warn">{{ $t('setup.mismatch') }}</p>
    </section>

    <section class="card">
      <p class="eyebrow">{{ $t('setup.s4') }}</p>
      <p class="tiny names-note">{{ $t('setup.namesNote') }}</p>
      <div class="names">
        <div
          v-for="i in game.playerCount"
          :key="i"
          class="seat"
          :class="{ dragging: dragFrom === i - 1 }"
          :data-seat="i - 1"
        >
          <span class="no">{{ i }}</span>
          <input
            :id="`player-name-${i}`"
            v-model="game.names[i - 1]"
            type="text"
            maxlength="10"
            :aria-label="$t('setup.seatLabel', { n: i })"
          />
          <!-- ponytail: pointer-only reorder, add arrow-key moves if keyboard users need it -->
          <span
            class="grip"
            aria-hidden="true"
            @pointerdown="startDrag(i - 1, $event)"
            @pointermove="dragOver"
            @pointerup="dragFrom = null"
            @pointercancel="dragFrom = null"
          >
            ≡
          </span>
        </div>
      </div>
    </section>

    <section class="card">
      <p class="eyebrow">{{ $t('setup.s5') }}</p>
      <OptionToggle
        :title="$t('opt.winMode.title')"
        :desc="$t('opt.winMode.desc')"
        :model-value="game.options.winMode === 'side'"
        @update:model-value="game.setOption('winMode', $event ? 'side' : 'all')"
      />
      <OptionToggle
        :title="$t('opt.sameGuardSameSaveDies.title')"
        :desc="$t('opt.sameGuardSameSaveDies.desc')"
        :model-value="game.options.sameGuardSameSaveDies"
        @update:model-value="game.setOption('sameGuardSameSaveDies', $event)"
      />
      <OptionToggle
        :title="$t('opt.witchSelfSaveFirstNightOnly.title')"
        :desc="$t('opt.witchSelfSaveFirstNightOnly.desc')"
        :model-value="game.options.witchSelfSaveFirstNightOnly"
        @update:model-value="game.setOption('witchSelfSaveFirstNightOnly', $event)"
      />
      <OptionToggle
        :title="$t('opt.witchNoDoubleSameNight.title')"
        :desc="$t('opt.witchNoDoubleSameNight.desc')"
        :model-value="game.options.witchNoDoubleSameNight"
        @update:model-value="game.setOption('witchNoDoubleSameNight', $event)"
      />
      <OptionToggle
        :title="$t('opt.hunterBlockedByPoison.title')"
        :desc="$t('opt.hunterBlockedByPoison.desc')"
        :model-value="game.options.hunterBlockedByPoison"
        @update:model-value="game.setOption('hunterBlockedByPoison', $event)"
      />
      <OptionToggle
        :title="$t('opt.callDeadRoles.title')"
        :desc="$t('opt.callDeadRoles.desc')"
        :model-value="game.options.callDeadRoles"
        @update:model-value="game.setOption('callDeadRoles', $event)"
      />

      <div class="roleline">
        <div class="txt">
          <b>{{ $t('opt.godMinSeconds.title') }}</b>
          <p class="tiny">{{ $t('opt.godMinSeconds.desc') }}</p>
        </div>
        <span class="stepper">
          <button
            @click="game.setOption('godMinSeconds', Math.max(10, game.options.godMinSeconds - 1))"
          >
            −
          </button>
          <span class="val">{{ game.options.godMinSeconds }}</span>
          <button
            @click="game.setOption('godMinSeconds', Math.min(30, game.options.godMinSeconds + 1))"
          >
            +
          </button>
        </span>
      </div>

      <div class="roleline speech">
        <div class="txt">
          <b>{{ $t('opt.speechMode.title') }}</b>
          <p class="tiny">{{ $t('opt.speechMode.desc') }}</p>
        </div>
        <div class="segmented">
          <button
            v-for="m in speechModes"
            :key="m"
            :class="{ sel: game.options.speechMode === m }"
            @click="game.setOption('speechMode', m)"
          >
            {{ $t(`opt.speechMode.${m}`) }}
          </button>
        </div>
      </div>

      <div v-if="game.options.speechMode === 'countdown'" class="roleline">
        <span class="nm">{{ $t('opt.speechSeconds') }}</span>
        <span class="stepper">
          <button
            @click="game.setOption('speechSeconds', Math.max(30, game.options.speechSeconds - 15))"
          >
            −
          </button>
          <span class="val wide">{{ game.options.speechSeconds }}</span>
          <button
            @click="game.setOption('speechSeconds', Math.min(240, game.options.speechSeconds + 15))"
          >
            +
          </button>
        </span>
      </div>
    </section>

    <section class="card">
      <p class="eyebrow">{{ $t('setup.s6') }}</p>
      <div class="roleline">
        <span class="nm">{{ $t('setup.voice') }}</span>
        <select
          id="voice-select"
          class="select"
          :value="game.options.voiceName ?? ''"
          @change="game.setOption('voiceName', ($event.target as HTMLSelectElement).value || null)"
        >
          <option value="">{{ $t('setup.autoVoice') }}</option>
          <option v-for="v in voices" :key="v.name" :value="v.name">
            {{ v.name }}（{{ v.lang }}）
          </option>
        </select>
      </div>
      <button class="btn ghost more" @click="previewVoice">{{ $t('setup.preview') }}</button>

      <div class="roleline">
        <div class="txt">
          <b>{{ $t('opt.nightSound.title') }}</b>
          <p class="tiny">{{ $t('opt.nightSound.desc') }}</p>
        </div>
        <div class="segmented">
          <button
            v-for="s in nightSounds"
            :key="s"
            :class="{ sel: game.options.nightSound === s }"
            @click="game.setOption('nightSound', s)"
          >
            {{ $t(`opt.nightSound.${s}`) }}
          </button>
        </div>
      </div>
    </section>

    <div class="btn-row">
      <RouterLink class="btn ghost" to="/rules">{{ $t('nav.rules') }}</RouterLink>
      <RouterLink class="btn ghost" to="/glossary">{{ $t('glossaryPage.title') }}</RouterLink>
      <RouterLink class="btn ghost" to="/records">{{ $t('nav.records') }}</RouterLink>
    </div>
  </div>

  <BottomBar>
    <button class="btn primary" :disabled="!game.boardValid" @click="game.startGame()">
      {{ $t('setup.start', { n: game.round }) }}
    </button>
  </BottomBar>
</template>

<style scoped>
.hero {
  padding: 26px 0 18px;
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

.count-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(58px, 1fr));
  gap: 8px;
}

.chip {
  padding: 11px 4px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  font-family: var(--mono);
  font-size: 15px;
  text-align: center;
}

.chip.sel {
  border-color: var(--gold);
  background: var(--gold);
  color: #1a1405;
  font-weight: 700;
}

.boards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
}

.board {
  padding: 12px 10px;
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
  font-size: 15px;
  font-weight: 500;
}

.board .tier {
  color: var(--faint);
  font-size: 12px;
}

.board .tier.advanced {
  color: var(--gold-dim);
}

.board .tier.expert {
  color: var(--violet);
}

.board:disabled {
  opacity: 0.45;
}

.board-note {
  margin: 12px 0 0;
}

.roleline {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--line-soft);
}

.roleline:last-child {
  border-bottom: 0;
}

.roleline .nm,
.roleline .txt {
  flex: 1;
}

.roleline .txt b {
  font-size: 15px;
  font-weight: 500;
}

.roleline .txt .tiny {
  margin: 2px 0 0;
}

.tag {
  padding: 2px 7px;
  border: 1px solid var(--line);
  border-radius: 20px;
  font-size: 11px;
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
  line-height: 1;
}

.stepper button:disabled {
  opacity: 0.3;
}

.stepper .val {
  width: 34px;
  font-family: var(--mono);
  font-size: 15px;
  text-align: center;
}

.stepper .val.wide {
  width: 46px;
}

.more {
  margin-top: 12px;
  padding: 10px;
  font-size: 13.5px;
}

.side-head {
  display: flex;
  justify-content: space-between;
}

.side-count {
  letter-spacing: 0.04em;
}

.blood {
  color: var(--blood);
}

.totals {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.icon {
  padding: 7px 11px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
}

.warn {
  margin: 10px 0 0;
  color: var(--blood);
}

.names-note {
  margin: -4px 0 12px;
}

.names {
  display: grid;
  gap: 8px;
}

.seat {
  display: flex;
  align-items: center;
  gap: 8px;
}

.seat .no {
  width: 2ch;
  color: var(--faint);
  font-family: var(--mono);
  font-size: 13px;
  text-align: right;
}

.seat.dragging input {
  border-color: var(--gold);
}

.grip {
  padding: 8px 12px;
  color: var(--faint);
  font-size: 20px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.select {
  max-width: 62%;
  padding: 9px 10px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text);
  font-family: inherit;
  font-size: 14px;
}

.names input {
  flex: 1;
  min-width: 0;
  padding: 11px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text);
  font-family: inherit;
  font-size: 15px;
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

@media (max-width: 380px) {
  .hero h1 {
    font-size: 26px;
  }
}
</style>
