<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { ROLES, canDetonate } from '../../game/roles'
import { useSpeech } from '../../composables/useSpeech'
import { useTimer } from '../../composables/useTimer'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'
import ScriptCard from '../../components/ScriptCard.vue'

const game = useGameStore()
const { say, sayNow } = useSpeech()
const timer = useTimer()

const deadNames = computed(() => game.dayDeaths.map((d) => game.nameOf(d.id)))
const speaker = computed(() => game.speechOrder[game.speechIndex] ?? null)
const noVoteRight = computed(() => game.alivePlayers.filter((p) => !p.canVote))

onMounted(() => {
  if (game.dayStep === 'reveal') say(game.dawnLine, game.options.voiceVolume > 0)
})
watch(
  () => game.dayStep,
  (s) => {
    timer.reset()
    if (s === 'idiot') {
      const who = game.idiotRevealedToday.map(game.nameOf).join('、')
      say(`${who} 翻牌為白痴，存活但失去投票權。今天不再投票。`, game.options.voiceVolume > 0)
    }
    if (s === 'vote') say('現在開始投票。', game.options.voiceVolume > 0)
  },
)
// keyed on the hunter, not dayStep: a second pending hunter keeps dayStep at 'hunter',
// so a dayStep watch never announced them
watch(
  () => (game.dayStep === 'hunter' ? game.pendingHunter : null),
  (id) => {
    if (id !== null) say(`${game.nameOf(id)}，你要選擇開槍嗎？`, game.options.voiceVolume > 0)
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
  sayNow(`${game.nameOf(speaker.value.id)} 請發言。`, game.options.voiceVolume > 0)
}

// Chain deaths (lovers, the charmed) are named without a cause: saying 殉情 would expose the link
function alsoOut(died: number[], announced: (number | null)[]) {
  const extra = died.filter((id) => !announced.includes(id))
  return extra.length ? `${extra.map(game.nameOf).join('、')} 也出局了。` : ''
}

// The line is stored even when the action did not end on dusk, so the dusk screen can show and
// replay whatever was announced last
function announce(line: string, interrupt = false) {
  game.setDuskLine(line)
  ;(interrupt ? sayNow : say)(line, game.options.voiceVolume > 0)
}

function shoot(id: number | null) {
  const died = game.hunterShoot(id)
  if (id !== null) announce(`${game.nameOf(id)} 出局了，請發表遺言。${alsoOut(died, [id])}`)
}

function confirmVote() {
  const target = game.voteTarget
  const died = game.castVote()
  if (target === null) announce('平票，本輪沒有人出局。')
  else if (died.includes(target))
    announce(`${game.nameOf(target)} 被投票出局，請發表遺言。${alsoOut(died, [target])}`)
}

const eventSheet = ref<'none' | 'menu' | 'detonate' | 'detonateTake' | 'knight' | 'knightTarget'>(
  'none',
)
const detonator = ref<number | null>(null)
const sheetError = ref('')

function chooseDetonator(id: number) {
  const p = game.byId(id)
  if (!p || ROLES[p.role].team !== 'wolf') {
    sheetError.value = `${game.nameOf(id)} 不是狼人，無法自爆。`
    return
  }
  if (!canDetonate(p)) {
    sheetError.value = '隱狼不能自爆。'
    return
  }
  sheetError.value = ''
  detonator.value = id
  if (p.role === 'whiteWolfKing') {
    eventSheet.value = 'detonateTake'
  } else {
    eventSheet.value = 'none'
    const died = game.detonate(id, null)
    announce(`${game.nameOf(p.id)} 自爆。${alsoOut(died, [id])}`, true)
  }
}

function confirmDetonateTake(takeId: number | null) {
  if (detonator.value === null) return
  const self = detonator.value
  const who = game.nameOf(self)
  eventSheet.value = 'none'
  const died = game.detonate(self, takeId)
  const also = alsoOut(died, [self, takeId])
  announce(
    takeId === null
      ? `${who} 自爆。${also}`
      : `${who} 自爆，帶走了 ${game.nameOf(takeId)}。${also}`,
    true,
  )
  detonator.value = null
}

// Picking the flipper first gives the judge feedback; picking a target straight away silently
// did nothing whenever no living knight existed, which read as "the buttons are broken".
function chooseKnight(id: number) {
  const p = game.byId(id)
  if (!p || p.role !== 'knight') {
    sheetError.value = `${game.nameOf(id)} 不是騎士，無法決鬥。`
    return
  }
  if (game.knightDueled) {
    sheetError.value = '騎士已經決鬥過了，每局只能決鬥一次。'
    return
  }
  sheetError.value = ''
  eventSheet.value = 'knightTarget'
}

function confirmDuel(targetId: number) {
  const knight = game.players.find((p) => p.role === 'knight' && p.alive)
  const target = game.byId(targetId)
  if (!knight || !target || game.knightDueled) return
  const targetIsWolf = ROLES[target.role].team === 'wolf'
  eventSheet.value = 'none'
  const died = game.knightDuel(targetId)
  const also = alsoOut(died, [targetIsWolf ? target.id : knight.id])
  announce(
    targetIsWolf
      ? `騎士決鬥成功，${game.nameOf(target.id)} 是狼人，出局。騎士 ${game.nameOf(knight.id)} 留在場上。${also}`
      : `騎士決鬥失敗，${game.nameOf(target.id)} 是好人。騎士 ${game.nameOf(knight.id)} 出局。${also}`,
    true,
  )
}

function closeSheet() {
  eventSheet.value = 'none'
  detonator.value = null
  sheetError.value = ''
}
</script>

<template>
  <template v-if="game.dayStep === 'reveal'">
    <section class="result-panel">
      <p class="eyebrow">昨晚</p>
      <template v-if="deadNames.length === 0">
        <p class="big good">平安夜</p>
        <p class="muted spaced">沒有人死亡。</p>
      </template>
      <template v-else>
        <p v-for="n in deadNames" :key="n" class="big wolf">{{ n }}</p>
        <p class="tiny spaced">
          死因不公布。{{
            game.night === 1 ? '首夜出局可留遺言後翻牌。' : '夜晚出局沒有遺言，直接翻牌。'
          }}
        </p>
      </template>
    </section>

    <section v-if="game.bearGrowl !== null" class="card spaced">
      <p class="eyebrow">熊人</p>
      <p class="muted no-m">
        {{ game.bearGrowl ? '熊人咆哮了 —— 左右鄰座之中有狼。' : '熊人沒有咆哮。' }}
      </p>
    </section>

    <BottomBar>
      <button class="btn primary" @click="game.afterReveal()">公布完畢</button>
    </BottomBar>
  </template>

  <template v-else-if="game.dayStep === 'idiot'">
    <section class="result-panel">
      <p class="eyebrow">翻牌</p>
      <p v-for="n in game.idiotRevealedToday" :key="n" class="big good">{{ game.nameOf(n) }}</p>
      <p class="muted spaced">是白痴，存活但從此失去投票權。</p>
      <p class="tiny spaced">依規則今天不再投票，直接進入黑夜。</p>
    </section>

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">上一步</button>
      <button class="btn primary" @click="game.afterIdiotReveal()">天黑請閉眼</button>
    </BottomBar>
  </template>

  <template v-else-if="game.dayStep === 'dusk'">
    <ScriptCard
      :line="game.duskLine"
      hint="讓所有人聽清楚後，再進入黑夜。"
      @replay="sayNow(game.duskLine, game.options.voiceVolume > 0)"
    />

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">上一步</button>
      <button class="btn primary" @click="game.endDusk()">天黑請閉眼</button>
    </BottomBar>
  </template>

  <template v-else-if="game.dayStep === 'hunter'">
    <section class="card">
      <p class="eyebrow">技能確認</p>
      <p class="ask">{{ game.nameOf(game.pendingHunter) }}，你要選擇開槍嗎？</p>
      <PlayerGrid :players="game.alivePlayers" @pick="shoot" />
      <button class="btn ghost spaced" @click="shoot(null)">不開槍</button>
      <p class="tiny spaced">照著上面那句話念就好，不要說出角色名稱。</p>
    </section>

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost" @click="game.undo()">上一步</button>
    </BottomBar>
  </template>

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

    <button class="btn ghost spaced" @click="eventSheet = 'menu'">白天特殊事件</button>

    <BottomBar>
      <button class="btn ghost back" @click="game.toVote()">跳過</button>
      <button class="btn primary" @click="game.toVote()">進入投票</button>
    </BottomBar>
  </template>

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
    </section>

    <button class="btn ghost spaced" @click="eventSheet = 'menu'">白天特殊事件</button>

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">上一步</button>
      <button class="btn primary" :disabled="!game.voteChosen" @click="confirmVote()">
        確認投票結果
      </button>
    </BottomBar>
  </template>

  <div v-if="eventSheet !== 'none'" class="scrim" @click.self="closeSheet()">
    <div class="sheet">
      <template v-if="eventSheet === 'menu'">
        <h2>白天特殊事件</h2>
        <p class="tiny">
          只有當玩家自己喊出來時才用得到。板子裡有的角色，出局後按鈕仍然保留，
          避免光憑按鈕就推斷出誰還活著。
        </p>
        <button class="btn spaced" @click="eventSheet = 'detonate'">有狼人自爆</button>
        <!-- the board is public, so hiding this when no knight was dealt leaks nothing;
             a dead knight keeps it, or its disappearing would announce the death -->
        <button v-if="game.roleExists('knight')" class="btn spaced" @click="eventSheet = 'knight'">
          騎士翻牌決鬥
        </button>
        <button class="btn ghost spaced" @click="closeSheet()">取消</button>
      </template>

      <template v-else-if="eventSheet === 'detonate'">
        <h2>誰自爆了</h2>
        <p class="tiny">自爆後當天不投票，直接進入黑夜。</p>
        <PlayerGrid :players="game.alivePlayers" @pick="chooseDetonator" />
        <p v-if="sheetError" class="tiny blood spaced">{{ sheetError }}</p>
        <button class="btn ghost spaced" @click="closeSheet()">取消</button>
      </template>

      <template v-else-if="eventSheet === 'detonateTake'">
        <h2>要帶走誰</h2>
        <p class="tiny">白狼王自爆時可以帶走一名玩家。</p>
        <PlayerGrid
          :players="game.alivePlayers.filter((p) => p.id !== detonator)"
          @pick="confirmDetonateTake"
        />
        <button class="btn ghost spaced" @click="confirmDetonateTake(null)">不帶走任何人</button>
      </template>

      <template v-else-if="eventSheet === 'knight'">
        <h2>誰翻牌成騎士</h2>
        <p class="tiny">翻牌後選擇決鬥對象，每局只能決鬥一次。</p>
        <PlayerGrid :players="game.alivePlayers" @pick="chooseKnight" />
        <p v-if="sheetError" class="tiny blood spaced">{{ sheetError }}</p>
        <button class="btn ghost spaced" @click="closeSheet()">取消</button>
      </template>

      <template v-else>
        <h2>騎士要決鬥誰</h2>
        <p class="tiny">
          對方是狼人則對方出局，是好人則騎士出局。無論結果如何，當天都直接進入黑夜。
        </p>
        <PlayerGrid
          :players="game.alivePlayers.filter((p) => p.role !== 'knight')"
          @pick="confirmDuel"
        />
        <button class="btn ghost spaced" @click="closeSheet()">取消</button>
      </template>
    </div>
  </div>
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

.ask {
  margin: 0 0 14px;
  font-family: var(--serif);
  font-size: 27px;
  line-height: 1.45;
}

.speaker {
  margin: 4px 0 0;
  font-family: var(--serif);
  font-size: 32px;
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
