<script setup lang="ts">
import { computed, onMounted, onScopeDispose, onUnmounted, ref, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { ROLES, seerSeesWolf } from '../../game/roles'
import type { NightStepId } from '../../game/nightFlow'
import { useSpeech } from '../../composables/useSpeech'
import { useHowl } from '../../composables/useHowl'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'
import ScriptCard from '../../components/ScriptCard.vue'
import { t } from '../../i18n'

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
  seerTarget.value ? seerSeesWolf(game.players, seerTarget.value) : false,
)
const seerCandidates = computed(() => alive.value.filter((p) => p.role !== 'seer'))

const graveTarget = computed(() => game.byId(game.lastVotedOut))
const graveIsWolf = computed(() =>
  graveTarget.value ? ROLES[graveTarget.value.role].team === 'wolf' : false,
)

const HOLLOW_MAP = {
  cupid: 'cupid',
  guard: 'guard',
  wolfBeauty: 'wolfBeauty',
  witch: 'witch',
  seer: 'seer',
  gravekeeper: 'gravekeeper',
} as const

const hollowName = computed(() => t(`roles.${step.value}.name`))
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

const nextLabel = computed(() => t(`night.next.${step.value}`))
const locked = computed(() => isGodStep.value && elapsed.value < minSeconds.value)
const nextDisabled = computed(() => {
  if (locked.value) return true
  if (hollow.value) return false
  if (step.value === 'seer') return game.nightActions.seerTarget === null
  if (step.value === 'cupid') return game.lovers === null
  return false
})
const blockedHint = computed(() => {
  if (locked.value) return t('night.wait', { n: minSeconds.value - elapsed.value })
  if (step.value === 'seer') return t('night.pickSeer')
  if (step.value === 'cupid') return t('night.pickTwo')
  return ''
})
</script>

<template>
  <ScriptCard
    :line="game.currentScript"
    :hint="$t('night.hint')"
    @replay="replay(game.options.voiceVolume > 0)"
  />

  <section v-if="hollow" class="card">
    <p class="muted no-m">{{ $t('night.hollow', { role: hollowName }) }}</p>
    <p class="tiny spaced">{{ $t('night.autoNext', { n: hollowAutoAt - elapsed }) }}</p>
  </section>

  <section v-else-if="step === 'open'" class="card">
    <p class="muted no-m">{{ $t('night.openNote') }}</p>
  </section>

  <section v-else-if="step === 'cupid'" class="card">
    <p class="eyebrow">{{ $t('night.cupidTitle') }}</p>
    <PlayerGrid :players="alive" :selected-ids="cupidPicks" @pick="pickLover" />
    <p v-if="cupidPicks.length" class="tiny spaced">
      {{ $t('night.picked', { names: cupidPicks.map(game.nameOf) }) }}
    </p>
    <p v-if="game.lovers" class="tiny spaced">
      {{ $t('night.loversNote') }}
    </p>
  </section>

  <section v-else-if="step === 'guard'" class="card">
    <p class="eyebrow">{{ $t('night.guardTitle') }}</p>
    <PlayerGrid
      :players="alive"
      :selected="game.nightActions.guardTarget"
      :disabled-ids="guardDisabled"
      @pick="game.setAction('guardTarget', $event)"
    />
    <p v-if="game.lastGuard !== null" class="tiny spaced">
      {{ $t('night.lastGuard', { name: game.nameOf(game.lastGuard) }) }}
    </p>
    <button class="btn ghost spaced" @click="game.setAction('guardTarget', null)">
      {{ $t('night.noGuard') }}
    </button>
  </section>

  <section v-else-if="step === 'wolf'" class="card">
    <p class="eyebrow">{{ $t('night.wolfTitle') }}</p>
    <PlayerGrid
      :players="alive"
      :selected="game.nightActions.wolfTarget"
      @pick="game.setAction('wolfTarget', $event)"
    />
    <button class="btn ghost spaced" @click="game.setAction('wolfTarget', null)">
      {{ $t('night.noKill') }}
    </button>
  </section>

  <section v-else-if="step === 'wolfBeauty'" class="card">
    <p class="eyebrow">{{ $t('night.charmTitle') }}</p>
    <p class="muted">{{ $t('night.charmNote') }}</p>
    <PlayerGrid
      :players="alive"
      :selected="game.nightActions.charmTarget"
      @pick="game.setAction('charmTarget', $event)"
    />
    <p v-if="game.charmed !== null" class="tiny spaced">
      {{ $t('night.charmed', { name: game.nameOf(game.charmed) }) }}
    </p>
    <button class="btn ghost spaced" @click="game.setAction('charmTarget', null)">
      {{ $t('night.keepCharm') }}
    </button>
  </section>

  <template v-else-if="step === 'witch'">
    <section class="card">
      <p class="eyebrow">{{ $t('night.antidote') }}</p>
      <p v-if="!game.witchStock.antidote" class="muted no-m">
        {{ $t('night.antidoteUsed') }}
      </p>
      <p v-else-if="victim === null" class="muted no-m">{{ $t('night.noVictim') }}</p>
      <template v-else>
        <p class="muted">
          {{ $t('night.victimBefore') }}<b class="blood">{{ $t(game.nameOf(victim)) }}</b
          >{{ $t('night.victimAfter') }}
        </p>
        <p v-if="selfSaveBlocked" class="tiny blood">{{ $t('night.selfBlocked') }}</p>
        <div v-else class="btn-row">
          <button
            class="btn"
            :class="{ primary: game.nightActions.witchSave }"
            @click="game.setAction('witchSave', true)"
          >
            {{ $t('night.useAntidote') }}
          </button>
          <button
            class="btn"
            :class="{ primary: !game.nightActions.witchSave }"
            @click="game.setAction('witchSave', false)"
          >
            {{ $t('night.dontUse') }}
          </button>
        </div>
      </template>
    </section>

    <section class="card spaced">
      <p class="eyebrow">{{ $t('night.poison') }}</p>
      <p v-if="!game.witchStock.poison" class="muted no-m">{{ $t('err.poisonUsed') }}</p>
      <p v-else-if="poisonBlockedByAntidote" class="muted no-m">
        {{ $t('night.poisonBlocked') }}
      </p>
      <template v-else>
        <p class="muted">{{ $t('night.poisonWho') }}</p>
        <PlayerGrid
          :players="alive"
          :selected="game.nightActions.witchPoison"
          @pick="game.setAction('witchPoison', $event)"
        />
        <button class="btn ghost spaced" @click="game.setAction('witchPoison', null)">
          {{ $t('night.noPoison') }}
        </button>
      </template>
    </section>
  </template>

  <template v-else-if="step === 'seer'">
    <section v-if="seerTarget" class="result-panel">
      <p class="eyebrow">{{ $t('night.seerResult') }}</p>
      <p class="muted no-m">{{ $t('night.seerIs', { name: seerTarget.name }) }}</p>
      <p class="big" :class="seerShowsWolf ? 'wolf' : 'good'">
        {{ seerShowsWolf ? $t('night.wolf') : $t('night.good') }}
      </p>
      <p class="tiny spaced">{{ $t('night.seerGesture') }}</p>
    </section>
    <section v-else class="card">
      <p class="eyebrow">{{ $t('night.seerTitle') }}</p>
      <PlayerGrid :players="seerCandidates" @pick="game.setAction('seerTarget', $event)" />
    </section>
  </template>

  <section v-else-if="step === 'gravekeeper'" class="result-panel">
    <p class="eyebrow">{{ $t('roles.gravekeeper.name') }}</p>
    <template v-if="graveTarget">
      <p class="muted no-m">{{ $t('night.graveIs', { name: graveTarget.name }) }}</p>
      <p class="big" :class="graveIsWolf ? 'wolf' : 'good'">
        {{ graveIsWolf ? $t('night.isWolf') : $t('night.notWolf') }}
      </p>
      <p class="tiny spaced">{{ $t('night.graveGesture') }}</p>
    </template>
    <template v-else>
      <p class="muted no-m">{{ $t('night.graveNone') }}</p>
      <p class="tiny spaced">{{ $t('night.graveKeep') }}</p>
    </template>
  </section>

  <BottomBar>
    <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">
      {{ $t('common.undo') }}
    </button>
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
