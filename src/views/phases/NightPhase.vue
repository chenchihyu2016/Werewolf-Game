<script setup lang="ts">
import { computed, onMounted, onScopeDispose, onUnmounted, ref, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { ROLES } from '../../game/roles'
import type { NightStepId } from '../../game/nightFlow'
import { useSpeech } from '../../composables/useSpeech'
import { useHowl } from '../../composables/useHowl'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'
import ScriptCard from '../../components/ScriptCard.vue'

const game = useGameStore()
const { say, replay } = useSpeech()
const howl = useHowl()

const step = computed(() => game.currentStep)
const alive = computed(() => game.alivePlayers)

onMounted(() => {
  if (step.value === 'open') void howl.play(game.options.musicVolume > 0, game.options.nightSound)
  say(game.currentScript, game.options.voiceVolume > 0)
})
// NightPhase unmounts at dawn, so this is where the night sound fades out
onUnmounted(() => howl.fadeOut(4000))
watch(
  () => game.currentScript,
  (line) => say(line, game.options.voiceVolume > 0),
)

const cupidPicks = ref<number[]>([])
function pickLover(id: number) {
  const next = cupidPicks.value.includes(id)
    ? cupidPicks.value.filter((x) => x !== id)
    : [...cupidPicks.value, id].slice(-2)
  cupidPicks.value = next
  if (next.length === 2) game.setLovers(next[0], next[1])
}

const guardDisabled = computed(() => (game.lastGuard !== null ? [game.lastGuard] : []))

const witchSelf = computed(() => game.players.find((p) => p.role === 'witch') ?? null)
const victim = computed(() => game.nightActions.wolfTarget)
const selfSaveBlocked = computed(
  () =>
    game.options.witchSelfSaveFirstNightOnly &&
    game.night > 1 &&
    witchSelf.value !== null &&
    victim.value === witchSelf.value.id,
)
const poisonBlockedByAntidote = computed(
  () => game.options.witchNoDoubleSameNight && game.nightActions.witchSave,
)

const seerTarget = computed(() => game.byId(game.nightActions.seerTarget))
const seerShowsWolf = computed(() =>
  seerTarget.value
    ? ROLES[seerTarget.value.role].team === 'wolf' && seerTarget.value.role !== 'hiddenWolf'
    : false,
)
const seerCandidates = computed(() => alive.value.filter((p) => p.role !== 'seer'))

const graveTarget = computed(() => game.byId(game.lastVotedOut))
const graveIsWolf = computed(() =>
  graveTarget.value ? ROLES[graveTarget.value.role].team === 'wolf' : false,
)

const HOLLOW_MAP = {
  cupid: '丘比特',
  guard: '守衛',
  wolfBeauty: '狼美人',
  witch: '女巫',
  seer: '預言家',
  gravekeeper: '守墓人',
} as const

const hollowName = computed(() => HOLLOW_MAP[step.value as keyof typeof HOLLOW_MAP] ?? '')
const hollow = computed(() => {
  const key = step.value as keyof typeof HOLLOW_MAP
  return key in HOLLOW_MAP ? game.stepIsHollow(key) : false
})

// 神職步驟一律鎖最短秒數才能按下一步，動作快慢才不會洩漏當晚有沒有用技能。
// 狼人一定在場，步驟長短不洩漏身分，所以不鎖。
// 已出局時沒人按也要自己過：在解鎖後 1–8 秒隨機結束，模擬真人按下的時間差，
// 固定秒數的話每晚都一樣長，會被推出該角色已死。
const GOD_STEPS: NightStepId[] = ['guard', 'wolfBeauty', 'witch', 'seer', 'gravekeeper']
const isGodStep = computed(() => GOD_STEPS.includes(step.value))
const minSeconds = computed(() => game.options.godMinSeconds)
const elapsed = ref(0)
const hollowAutoAt = ref(0)
let tickHandle: ReturnType<typeof setInterval> | null = null

watch(
  step,
  () => {
    if (tickHandle) clearInterval(tickHandle)
    tickHandle = null
    elapsed.value = 0
    if (!isGodStep.value) return
    hollowAutoAt.value = minSeconds.value + 1 + Math.floor(Math.random() * 8)
    tickHandle = setInterval(() => {
      elapsed.value += 1
      if (hollow.value && elapsed.value >= hollowAutoAt.value) game.advanceNight()
    }, 1000)
  },
  { immediate: true },
)
onScopeDispose(() => {
  if (tickHandle) clearInterval(tickHandle)
})

const CLOSE_LABEL: Record<string, string> = {
  open: '下一步',
  cupid: '丘比特請閉眼・下一步',
  guard: '守衛請閉眼・下一步',
  wolf: '狼人請閉眼・下一步',
  wolfBeauty: '狼美人請閉眼・下一步',
  witch: '女巫請閉眼・下一步',
  seer: '預言家請閉眼・下一步',
  gravekeeper: '守墓人請閉眼・下一步',
}

const nextLabel = computed(() => CLOSE_LABEL[step.value] ?? '下一步')
const locked = computed(() => isGodStep.value && elapsed.value < minSeconds.value)
const nextDisabled = computed(() => {
  if (locked.value) return true
  if (hollow.value) return false
  if (step.value === 'seer') return game.nightActions.seerTarget === null
  if (step.value === 'cupid') return game.lovers === null
  return false
})
const blockedHint = computed(() => {
  if (locked.value) return `請稍候 ${minSeconds.value - elapsed.value} 秒`
  if (step.value === 'seer') return '請先選擇查驗對象'
  if (step.value === 'cupid') return '請選擇兩位玩家'
  return ''
})
</script>

<template>
  <ScriptCard
    :line="game.currentScript"
    hint="讓所有人聽清楚後，再進行下一步。"
    @replay="replay(game.options.voiceVolume > 0)"
  />

  <section v-if="hollow" class="card">
    <p class="muted no-m">{{ hollowName }}已經出局，無法使用技能。這一步只是照常呼叫。</p>
    <p class="tiny spaced">{{ hollowAutoAt - elapsed }} 秒後自動進入下一步。</p>
  </section>

  <section v-else-if="step === 'open'" class="card">
    <p class="muted no-m">確認全部玩家都閉上眼睛後，開始夜晚流程。</p>
  </section>

  <section v-else-if="step === 'cupid'" class="card">
    <p class="eyebrow">連結哪兩位成為情侶</p>
    <PlayerGrid :players="alive" :selected-ids="cupidPicks" @pick="pickLover" />
    <p v-if="cupidPicks.length" class="tiny spaced">
      已選：{{ cupidPicks.map(game.nameOf).join('、') }}
    </p>
    <p v-if="game.lovers" class="tiny spaced">
      請拍醒這兩位互相確認身分，再讓他們閉眼。情侶其中一人死亡時，另一人會殉情。
    </p>
  </section>

  <section v-else-if="step === 'guard'" class="card">
    <p class="eyebrow">守衛守護誰</p>
    <PlayerGrid
      :players="alive"
      :selected="game.nightActions.guardTarget"
      :disabled-ids="guardDisabled"
      @pick="game.setAction('guardTarget', $event)"
    />
    <p v-if="game.lastGuard !== null" class="tiny spaced">
      上一晚守護的是 {{ game.nameOf(game.lastGuard) }}，本晚不能重複。
    </p>
    <button class="btn ghost spaced" @click="game.setAction('guardTarget', null)">
      今晚不守護任何人
    </button>
  </section>

  <section v-else-if="step === 'wolf'" class="card">
    <p class="eyebrow">狼人要擊殺誰</p>
    <PlayerGrid
      :players="alive"
      :selected="game.nightActions.wolfTarget"
      @pick="game.setAction('wolfTarget', $event)"
    />
    <button class="btn ghost spaced" @click="game.setAction('wolfTarget', null)">
      空刀（今晚不殺人）
    </button>
  </section>

  <section v-else-if="step === 'wolfBeauty'" class="card">
    <p class="eyebrow">狼美人魅惑誰</p>
    <p class="muted">狼美人死亡時，被魅惑的人會殉情。</p>
    <PlayerGrid
      :players="alive"
      :selected="game.nightActions.charmTarget"
      @pick="game.setAction('charmTarget', $event)"
    />
    <p v-if="game.charmed !== null" class="tiny spaced">
      目前被魅惑的是 {{ game.nameOf(game.charmed) }}，重新選擇會取代原本的對象。
    </p>
    <button class="btn ghost spaced" @click="game.setAction('charmTarget', null)">
      今晚不更換魅惑對象
    </button>
  </section>

  <template v-else-if="step === 'witch'">
    <section class="card">
      <p class="eyebrow">解藥</p>
      <p v-if="!game.witchStock.antidote" class="muted no-m">
        解藥已經用掉了。依規則不再告知女巫今晚的死訊。
      </p>
      <p v-else-if="victim === null" class="muted no-m">今晚狼人沒有擊殺任何人，無須用藥。</p>
      <template v-else>
        <p class="muted">
          今晚被狼人擊殺的是 <b class="blood">{{ game.nameOf(victim) }}</b
          >。
        </p>
        <p v-if="selfSaveBlocked" class="tiny blood">死者就是女巫本人，依規則第二夜起不可自救。</p>
        <div v-else class="btn-row">
          <button
            class="btn"
            :class="{ primary: game.nightActions.witchSave }"
            @click="game.setAction('witchSave', true)"
          >
            使用解藥
          </button>
          <button
            class="btn"
            :class="{ primary: !game.nightActions.witchSave }"
            @click="game.setAction('witchSave', false)"
          >
            不使用
          </button>
        </div>
      </template>
    </section>

    <section class="card spaced">
      <p class="eyebrow">毒藥</p>
      <p v-if="!game.witchStock.poison" class="muted no-m">毒藥已經用掉了。</p>
      <p v-else-if="poisonBlockedByAntidote" class="muted no-m">
        本晚已使用解藥，依規則不能再下毒。
      </p>
      <template v-else>
        <p class="muted">要毒誰？不用就略過。</p>
        <PlayerGrid
          :players="alive"
          :selected="game.nightActions.witchPoison"
          @pick="game.setAction('witchPoison', $event)"
        />
        <button class="btn ghost spaced" @click="game.setAction('witchPoison', null)">
          今晚不使用毒藥
        </button>
      </template>
    </section>
  </template>

  <template v-else-if="step === 'seer'">
    <section v-if="seerTarget" class="result-panel">
      <p class="eyebrow">查驗結果</p>
      <p class="muted no-m">{{ seerTarget.name }} 的身分是</p>
      <p class="big" :class="seerShowsWolf ? 'wolf' : 'good'">
        {{ seerShowsWolf ? '狼人' : '好人' }}
      </p>
      <p class="tiny spaced">請用手勢（拇指向上／向下）告知預言家，不要念出聲音。</p>
    </section>
    <section v-else class="card">
      <p class="eyebrow">預言家查驗誰</p>
      <PlayerGrid :players="seerCandidates" @pick="game.setAction('seerTarget', $event)" />
    </section>
  </template>

  <section v-else-if="step === 'gravekeeper'" class="result-panel">
    <p class="eyebrow">守墓人</p>
    <template v-if="graveTarget">
      <p class="muted no-m">昨天被投票出局的 {{ graveTarget.name }}</p>
      <p class="big" :class="graveIsWolf ? 'wolf' : 'good'">
        {{ graveIsWolf ? '是狼人' : '不是狼人' }}
      </p>
      <p class="tiny spaced">請用手勢告知守墓人，不要念出聲音。</p>
    </template>
    <template v-else>
      <p class="muted no-m">昨天沒有人被投票出局，今晚沒有資訊可以給。</p>
      <p class="tiny spaced">仍然請守墓人睜眼再閉眼，保持流程一致。</p>
    </template>
  </section>

  <BottomBar>
    <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">上一步</button>
    <button class="btn primary" :disabled="nextDisabled" @click="game.advanceNight()">
      {{ nextDisabled ? blockedHint : nextLabel }}
    </button>
  </BottomBar>
</template>

<style scoped>
.no-m {
  margin: 0;
}

.spaced {
  margin-top: 12px;
}

.blood {
  color: var(--blood);
}

.result-panel .big {
  margin: 6px 0 0;
}
</style>
