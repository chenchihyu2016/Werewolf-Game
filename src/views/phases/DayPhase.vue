<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { useSpeech } from '../../composables/useSpeech'
import { useTimer } from '../../composables/useTimer'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'

const game = useGameStore()
const { speak } = useSpeech()
const timer = useTimer()

const deadNames = computed(() => game.dayDeaths.map((d) => game.nameOf(d.id)))
const speaker = computed(() => game.alivePlayers[game.speechIndex] ?? null)
const voters = computed(() => game.alivePlayers.filter((p) => p.canVote))
const noVoteRight = computed(() => game.alivePlayers.filter((p) => !p.canVote))

onMounted(() => {
  if (game.dayStep === 'reveal') speak(game.dawnLine, game.options.voiceOn)
})
watch(
  () => game.dayStep,
  (s) => {
    timer.reset()
    if (s === 'hunter') speak('獵人請發動技能。', game.options.voiceOn)
    if (s === 'vote') speak('現在開始投票。', game.options.voiceOn)
  },
)
watch(
  () => game.speechIndex,
  () => timer.reset(),
)

function startSpeech() {
  if (!speaker.value) return
  if (game.options.speechMode === 'countdown') timer.start(game.options.speechSeconds, 'countdown')
  else timer.start(0, 'stopwatch')
  speak(`${speaker.value.name} 請發言。`, game.options.voiceOn)
}

function shoot(id: number | null) {
  if (id !== null) speak(`${game.nameOf(id)} 被獵人帶走了。`, game.options.voiceOn)
  game.hunterShoot(id)
}

function confirmVote() {
  if (game.voteTarget === null) speak('平票，本輪沒有人出局。', game.options.voiceOn)
  else speak(`${game.nameOf(game.voteTarget)} 被投票出局。`, game.options.voiceOn)
  game.castVote()
}
</script>

<template>
  <!-- 公布死訊 -->
  <template v-if="game.dayStep === 'reveal'">
    <section class="result-panel">
      <p class="eyebrow">昨晚</p>
      <template v-if="deadNames.length === 0">
        <p class="big good">平安夜</p>
        <p class="muted spaced">沒有人死亡。</p>
      </template>
      <template v-else>
        <p v-for="n in deadNames" :key="n" class="big wolf">{{ n }}</p>
        <p class="tiny spaced">死因不公布。出局玩家可留遺言後翻牌。</p>
      </template>
    </section>

    <section v-if="game.bearGrowl !== null" class="card spaced">
      <p class="eyebrow">熊人</p>
      <p class="muted no-m">
        {{ game.bearGrowl ? '熊人咆哮了 —— 左右鄰座之中有狼。' : '熊人沒有咆哮。' }}
      </p>
    </section>

    <section v-if="game.idiotRevealedToday.length" class="card spaced">
      <p class="eyebrow">白痴翻牌</p>
      <p class="muted no-m">
        {{ game.idiotRevealedToday.map(game.nameOf).join('、') }} 翻牌為白痴，存活但失去投票權。
      </p>
    </section>

    <BottomBar>
      <button class="btn primary" @click="game.afterReveal()">公布完畢</button>
    </BottomBar>
  </template>

  <!-- 獵人開槍 -->
  <template v-else-if="game.dayStep === 'hunter'">
    <section class="card">
      <p class="eyebrow">獵人技能</p>
      <p class="muted">
        <b class="violet">{{ game.nameOf(game.pendingHunter) }}</b> 是獵人，可以開槍帶走一名玩家。
      </p>
      <PlayerGrid :players="game.alivePlayers" @pick="shoot" />
      <button class="btn ghost spaced" @click="shoot(null)">放棄開槍</button>
    </section>
  </template>

  <!-- 發言 -->
  <template v-else-if="game.dayStep === 'speech'">
    <section class="card">
      <p class="eyebrow">輪流發言 {{ game.speechIndex + 1 }} / {{ game.alivePlayers.length }}</p>
      <p class="speaker">{{ speaker?.name }}</p>

      <template v-if="game.options.speechMode !== 'none'">
        <p class="timer" :class="{ low: timer.low.value && timer.running.value }">
          {{ timer.running.value || timer.seconds.value > 0 ? timer.label.value : '—' }}
        </p>
        <div class="btn-row">
          <button v-if="timer.running.value" class="btn" @click="timer.stop()">暫停</button>
          <button
            v-else
            class="btn"
            @click="timer.seconds.value > 0 ? timer.resume() : startSpeech()"
          >
            {{ timer.seconds.value > 0 ? '繼續' : '開始計時' }}
          </button>
          <button class="btn" @click="game.nextSpeaker()">下一位</button>
        </div>
      </template>
      <button v-else class="btn" @click="game.nextSpeaker()">下一位</button>
    </section>

    <BottomBar>
      <button class="btn ghost back" @click="game.toVote()">跳過</button>
      <button class="btn primary" @click="game.toVote()">進入投票</button>
    </BottomBar>
  </template>

  <!-- 投票 -->
  <template v-else>
    <section class="card">
      <p class="eyebrow">投票結果</p>
      <p class="muted">請選擇被票出局的玩家。</p>
      <PlayerGrid
        :players="game.alivePlayers"
        :selected="game.voteTarget"
        @pick="game.chooseVote"
      />
      <p v-if="noVoteRight.length" class="tiny spaced">
        {{ noVoteRight.map((p) => p.name).join('、') }} 已翻牌為白痴，沒有投票權（仍可被票出）。
      </p>
      <button class="btn ghost spaced" @click="game.chooseVote(null)">平票・本輪無人出局</button>
      <p class="tiny spaced">目前有投票權的人數：{{ voters.length }}</p>
    </section>

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">上一步</button>
      <button class="btn primary" :disabled="!game.voteChosen" @click="confirmVote()">
        確認並進入夜晚
      </button>
    </BottomBar>
  </template>
</template>

<style scoped>
.no-m {
  margin: 0;
}

.spaced {
  margin-top: 12px;
}

.violet {
  color: var(--violet);
}

.speaker {
  margin: 4px 0 0;
  font-family: var(--serif);
  font-size: 26px;
  text-align: center;
}

.timer {
  padding: 6px 0 10px;
  font-family: var(--mono);
  font-size: 56px;
  font-variant-numeric: tabular-nums;
  text-align: center;
  letter-spacing: 0.02em;
}

.timer.low {
  color: var(--blood);
}
</style>
