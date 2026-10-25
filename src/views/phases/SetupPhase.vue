<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useGameStore } from '../../stores/game'
import { ROLES, ROLE_ORDER } from '../../game/roles'
import { MAX_PLAYERS, MIN_PLAYERS, TIER_LABEL } from '../../game/presets'
import type { NightSound, RoleKey, SpeechMode } from '../../game/types'
import BottomBar from '../../components/BottomBar.vue'
import OptionToggle from '../../components/OptionToggle.vue'
import { useSpeech, zhVoices } from '../../composables/useSpeech'

const game = useGameStore()
const showAllRoles = ref(false)
const { sayNow } = useSpeech()

function previewVoice() {
  sayNow('天黑請閉眼。狼人請睜眼。', true)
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

const speechModes: { value: SpeechMode; label: string }[] = [
  { value: 'none', label: '不計時' },
  { value: 'countdown', label: '倒數' },
  { value: 'stopwatch', label: '碼表' },
]

const nightSounds: { value: NightSound; label: string }[] = [
  { value: 'howl', label: '狼嚎' },
  { value: 'piano', label: '鋼琴' },
  { value: 'snowfall', label: '雪落' },
]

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
  if (def.team === 'wolf') return { text: '狼', color: 'var(--blood)', border: '#5a2a30' }
  if (def.god) return { text: '神', color: 'var(--violet)', border: '#3c3468' }
  return { text: '民', color: 'var(--faint)', border: 'var(--line)' }
}
</script>

<template>
  <div class="stack">
    <div class="hero">
      <div class="moon" />
      <h1>狼人殺法官台</h1>
      <p class="muted">語音主持・自動結算・現場一台裝置就能開局</p>
    </div>

    <section class="card">
      <p class="eyebrow">一・遊戲人數</p>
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
      <p class="eyebrow">二・選擇板子</p>
      <div class="boards">
        <button
          v-for="b in game.boardsForCount"
          :key="b.id"
          class="board"
          :class="{ sel: b.id === game.boardId }"
          @click="game.applyBoard(b.id)"
        >
          <b>{{ b.label }}</b>
          <span class="tier" :class="b.tier">{{ TIER_LABEL[b.tier] }}</span>
        </button>
        <button class="board" :class="{ sel: game.boardId === 'custom' }" disabled>
          <b>自訂</b>
          <span class="tier">調整下方數量</span>
        </button>
      </div>
      <p v-if="activeBoard" class="tiny board-note">{{ activeBoard.note }}</p>
    </section>

    <section class="card">
      <p class="eyebrow side-head">
        三・角色配置
        <span class="side-count">
          <b class="blood">狼 {{ wolfCount }}</b> ／ 神 {{ godCount }}＋民
          {{ game.total - wolfCount - godCount }}
        </span>
      </p>
      <div v-for="role in visibleRoles" :key="role" class="roleline">
        <span class="nm">{{ ROLES[role].name }}</span>
        <span
          class="tag"
          :style="{ color: teamTag(role).color, borderColor: teamTag(role).border }"
        >
          {{ teamTag(role).text }}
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
        {{ showAllRoles ? '只顯示這局用到的角色' : '更多角色（共 14 種）' }}
      </button>

      <hr class="sep" />
      <div class="totals">
        <span class="muted">
          合計
          <b :style="{ color: game.boardValid ? 'var(--sage)' : 'var(--blood)' }">
            {{ game.total }}
          </b>
          / {{ game.playerCount }} 人
        </span>
        <button class="icon" @click="game.applyBoard(game.boardsForCount[0].id)">
          回到推薦配置
        </button>
      </div>
      <p v-if="!game.boardValid" class="tiny warn">角色總數與人數不符，無法開始。</p>
    </section>

    <section class="card">
      <p class="eyebrow">四・玩家名單</p>
      <p class="tiny names-note">
        依座位順序填寫，按住右側 ≡ 拖曳可調整座位。MVP 與死訊都會用到這些名字。
      </p>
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
            :aria-label="`第 ${i} 位玩家`"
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
      <p class="eyebrow">五・規則設定</p>
      <OptionToggle
        title="屠邊獲勝"
        desc="狼人殺光所有神職、或殺光所有平民即獲勝。關閉則為屠城（要殺光全部好人）。"
        :model-value="game.options.winMode === 'side'"
        @update:model-value="game.setOption('winMode', $event ? 'side' : 'all')"
      />
      <OptionToggle
        title="同守同救則死亡"
        desc="守衛守護與女巫解藥同時作用在同一人時，該玩家仍然死亡。"
        :model-value="game.options.sameGuardSameSaveDies"
        @update:model-value="game.setOption('sameGuardSameSaveDies', $event)"
      />
      <OptionToggle
        title="女巫僅首夜可自救"
        desc="第二夜之後，女巫不能用解藥救自己。"
        :model-value="game.options.witchSelfSaveFirstNightOnly"
        @update:model-value="game.setOption('witchSelfSaveFirstNightOnly', $event)"
      />
      <OptionToggle
        title="女巫同夜不可雙藥"
        desc="同一晚使用解藥後就不能再下毒。"
        :model-value="game.options.witchNoDoubleSameNight"
        @update:model-value="game.setOption('witchNoDoubleSameNight', $event)"
      />
      <OptionToggle
        title="獵人被毒不可開槍"
        desc="被女巫毒死時無法發動技能。"
        :model-value="game.options.hunterBlockedByPoison"
        @update:model-value="game.setOption('hunterBlockedByPoison', $event)"
      />
      <OptionToggle
        title="已出局角色照常呼叫"
        desc="即使該角色已出局，夜晚仍照流程念到他，避免大家從跳過的步驟推斷身分。"
        :model-value="game.options.callDeadRoles"
        @update:model-value="game.setOption('callDeadRoles', $event)"
      />

      <div class="roleline">
        <div class="txt">
          <b>神職最短秒數</b>
          <p class="tiny">
            神職步驟開始後，要等這麼久才能按下一步，避免大家從動作快慢推斷有沒有用技能。
          </p>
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
          <b>發言計時</b>
          <p class="tiny">白天輪流發言的方式。</p>
        </div>
        <div class="segmented">
          <button
            v-for="m in speechModes"
            :key="m.value"
            :class="{ sel: game.options.speechMode === m.value }"
            @click="game.setOption('speechMode', m.value)"
          >
            {{ m.label }}
          </button>
        </div>
      </div>

      <div v-if="game.options.speechMode === 'countdown'" class="roleline">
        <span class="nm">每人秒數</span>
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
      <p class="eyebrow">六・語音</p>
      <div class="roleline">
        <span class="nm">使用的語音</span>
        <select
          id="voice-select"
          class="select"
          :value="game.options.voiceName ?? ''"
          @change="game.setOption('voiceName', ($event.target as HTMLSelectElement).value || null)"
        >
          <option value="">自動挑選</option>
          <option v-for="v in zhVoices" :key="v.name" :value="v.name">
            {{ v.name }}（{{ v.lang }}）
          </option>
        </select>
      </div>
      <button class="btn ghost more" @click="previewVoice">試聽</button>

      <div class="roleline">
        <div class="txt">
          <b>夜晚配樂</b>
          <p class="tiny">天黑時淡入並循環播放，天亮後淡出。音量在上方的「音量」調整。</p>
        </div>
        <div class="segmented">
          <button
            v-for="s in nightSounds"
            :key="s.value"
            :class="{ sel: game.options.nightSound === s.value }"
            @click="game.setOption('nightSound', s.value)"
          >
            {{ s.label }}
          </button>
        </div>
      </div>
    </section>

    <div class="btn-row">
      <RouterLink class="btn ghost" to="/rules">角色與規則</RouterLink>
      <RouterLink class="btn ghost" to="/glossary">專有名詞速查</RouterLink>
      <RouterLink class="btn ghost" to="/records">MVP 紀錄</RouterLink>
    </div>
  </div>

  <BottomBar>
    <button class="btn primary" :disabled="!game.boardValid" @click="game.startGame()">
      開始第 {{ game.round }} 局・發牌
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
