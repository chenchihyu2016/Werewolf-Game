<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { ROLES } from '../../game/roles'
import { useSpeech } from '../../composables/useSpeech'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'
import ScriptCard from '../../components/ScriptCard.vue'

const game = useGameStore()
const { speak } = useSpeech()

const step = computed(() => game.currentStep)
const alive = computed(() => game.alivePlayers)

onMounted(() => speak(game.currentScript, game.options.voiceOn))
watch(
  () => game.currentScript,
  (line) => speak(line, game.options.voiceOn),
)

/* ---- 守衛 ---- */
const guardDisabled = computed(() => (game.lastGuard !== null ? [game.lastGuard] : []))

/* ---- 女巫 ---- */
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

/* ---- 預言家 ---- */
const seerTarget = computed(() => game.byId(game.nightActions.seerTarget))
const seerIsWolf = computed(() =>
  seerTarget.value ? ROLES[seerTarget.value.role].team === 'wolf' : false,
)
const seerCandidates = computed(() => alive.value.filter((p) => p.role !== 'seer'))

const hollow = computed(() => {
  if (step.value === 'guard') return game.stepIsHollow('guard')
  if (step.value === 'witch') return game.stepIsHollow('witch')
  if (step.value === 'seer') return game.stepIsHollow('seer')
  return false
})

const hollowName = computed(() => {
  if (step.value === 'guard') return '守衛'
  if (step.value === 'witch') return '女巫'
  if (step.value === 'seer') return '預言家'
  return ''
})

const nextLabel = computed(() => {
  switch (step.value) {
    case 'open':
      return '下一步'
    case 'guard':
      return '守衛請閉眼・下一步'
    case 'wolf':
      return '狼人請閉眼・下一步'
    case 'witch':
      return '女巫請閉眼・下一步'
    case 'seer':
      return '預言家請閉眼・下一步'
    default:
      return '下一步'
  }
})

const nextDisabled = computed(
  () => step.value === 'seer' && !hollow.value && game.nightActions.seerTarget === null,
)
</script>

<template>
  <ScriptCard :line="game.currentScript" hint="讓所有人聽清楚後，再進行下一步。" />

  <section v-if="hollow" class="card">
    <p class="muted no-m">{{ hollowName }}已經出局，這一步只是照常呼叫，直接進行下一步即可。</p>
    <p class="tiny spaced">記得保持和平常一樣的停頓長度。</p>
  </section>

  <section v-else-if="step === 'open'" class="card">
    <p class="muted no-m">確認全部玩家都閉上眼睛後，開始夜晚流程。</p>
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
      <p class="big" :class="seerIsWolf ? 'wolf' : 'good'">
        {{ seerIsWolf ? '狼人' : '好人' }}
      </p>
      <p class="tiny spaced">請用手勢（拇指向上／向下）告知預言家，不要念出聲音。</p>
    </section>
    <section v-else class="card">
      <p class="eyebrow">預言家查驗誰</p>
      <PlayerGrid :players="seerCandidates" @pick="game.setAction('seerTarget', $event)" />
    </section>
  </template>

  <BottomBar>
    <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">上一步</button>
    <button class="btn primary" :disabled="nextDisabled" @click="game.advanceNight()">
      {{ nextDisabled ? '請先選擇查驗對象' : nextLabel }}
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
