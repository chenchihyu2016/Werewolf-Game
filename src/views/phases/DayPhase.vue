<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { ROLES, canDetonate } from '../../game/roles'
import { useSpeech } from '../../composables/useSpeech'
import { useTimer } from '../../composables/useTimer'
import BottomBar from '../../components/BottomBar.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'
import ScriptCard from '../../components/ScriptCard.vue'
import type { Msg } from '../../game/types'
import { t } from '../../i18n'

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
      say(
        { k: 'day.idiotSay', p: { names: game.idiotRevealedToday.map(game.nameOf) } },
        game.options.voiceVolume > 0,
      )
    }
    if (s === 'vote') say('log.vote', game.options.voiceVolume > 0)
  },
)
// keyed on the hunter, not dayStep: a second pending hunter keeps dayStep at 'hunter',
// so a dayStep watch never announced them
watch(
  () => (game.dayStep === 'hunter' ? game.pendingHunter : null),
  (id) => {
    if (id !== null)
      say({ k: 'log.hunterAsk', p: { name: game.nameOf(id) } }, game.options.voiceVolume > 0)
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
  sayNow(
    { k: 'day.pleaseSpeak', p: { name: game.nameOf(speaker.value.id) } },
    game.options.voiceVolume > 0,
  )
}

// Chain deaths (lovers, the charmed) are named without a cause: saying 殉情 would expose the link
function alsoOut(died: number[], announced: (number | null)[]): Msg {
  const extra = died.filter((id) => !announced.includes(id))
  return extra.length ? { k: 'log.alsoOut', p: { names: extra.map(game.nameOf) } } : ''
}

// The line is stored even when the action did not end on dusk, so the dusk screen can show and
// replay whatever was announced last
function announce(line: Msg, interrupt = false) {
  game.setDuskLine(line)
  ;(interrupt ? sayNow : say)(line, game.options.voiceVolume > 0)
}

function shoot(id: number | null) {
  const died = game.hunterShoot(id)
  if (id !== null)
    announce([{ k: 'day.shotOut', p: { name: game.nameOf(id) } }, alsoOut(died, [id])])
}

function confirmVote() {
  const target = game.voteTarget
  const died = game.castVote()
  if (target === null) announce('day.tie')
  else if (died.includes(target))
    announce([{ k: 'day.votedOut', p: { name: game.nameOf(target) } }, alsoOut(died, [target])])
}

const eventSheet = ref<'none' | 'menu' | 'detonate' | 'detonateTake' | 'knight' | 'knightTarget'>(
  'none',
)
const detonator = ref<number | null>(null)
const sheetError = ref('')

function chooseDetonator(id: number) {
  const p = game.byId(id)
  if (!p || ROLES[p.role].team !== 'wolf') {
    sheetError.value = t('day.notWolf', { name: game.nameOf(id) })
    return
  }
  if (!canDetonate(p)) {
    sheetError.value = t('day.hiddenNoDetonate')
    return
  }
  sheetError.value = ''
  detonator.value = id
  if (p.role === 'whiteWolfKing') {
    eventSheet.value = 'detonateTake'
  } else {
    eventSheet.value = 'none'
    const died = game.detonate(id, null)
    announce([{ k: 'log.detonate', p: { name: game.nameOf(p.id) } }, alsoOut(died, [id])], true)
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
    [
      takeId === null
        ? { k: 'log.detonate', p: { name: who } }
        : { k: 'log.detonateTake', p: { name: who, target: game.nameOf(takeId) } },
      also,
    ],
    true,
  )
  detonator.value = null
}

// Picking the flipper first gives the judge feedback; picking a target straight away silently
// did nothing whenever no living knight existed, which read as "the buttons are broken".
function chooseKnight(id: number) {
  const p = game.byId(id)
  if (!p || p.role !== 'knight') {
    sheetError.value = t('day.notKnight', { name: game.nameOf(id) })
    return
  }
  if (game.knightDueled) {
    sheetError.value = t('day.dueled')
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
    [
      {
        k: targetIsWolf ? 'day.duelWin' : 'day.duelLose',
        p: { target: game.nameOf(target.id), name: game.nameOf(knight.id) },
      },
      also,
    ],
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
      <p class="eyebrow">{{ $t('day.lastNight') }}</p>
      <template v-if="deadNames.length === 0">
        <p class="big good">{{ $t('day.peaceful') }}</p>
        <p class="muted spaced">{{ $t('day.nobodyDied') }}</p>
      </template>
      <template v-else>
        <p v-for="(n, i) in deadNames" :key="i" class="big wolf">{{ $t(n) }}</p>
        <p class="tiny spaced">
          {{ $t('day.noCause')
          }}{{ game.night === 1 ? $t('day.firstNightWords') : $t('day.noWords') }}
        </p>
      </template>
    </section>

    <section v-if="game.bearGrowl !== null" class="card spaced">
      <p class="eyebrow">{{ $t('roles.bear.name') }}</p>
      <p class="muted no-m">
        {{ game.bearGrowl ? $t('day.growl') : $t('dawn.noGrowl') }}
      </p>
    </section>

    <BottomBar>
      <button class="btn primary" @click="game.afterReveal()">{{ $t('day.revealDone') }}</button>
    </BottomBar>
  </template>

  <template v-else-if="game.dayStep === 'idiot'">
    <section class="result-panel">
      <p class="eyebrow">{{ $t('day.flip') }}</p>
      <p v-for="n in game.idiotRevealedToday" :key="n" class="big good">{{ $t(game.nameOf(n)) }}</p>
      <p class="muted spaced">{{ $t('day.isIdiot') }}</p>
      <p class="tiny spaced">{{ $t('day.idiotNoVote') }}</p>
    </section>

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">
        {{ $t('common.undo') }}
      </button>
      <button class="btn primary" @click="game.afterIdiotReveal()">
        {{ $t('day.nightfall') }}
      </button>
    </BottomBar>
  </template>

  <template v-else-if="game.dayStep === 'dusk'">
    <ScriptCard
      :line="game.duskLine"
      :hint="$t('day.duskHint')"
      @replay="sayNow(game.duskLine, game.options.voiceVolume > 0)"
    />

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">
        {{ $t('common.undo') }}
      </button>
      <button class="btn primary" @click="game.endDusk()">{{ $t('day.nightfall') }}</button>
    </BottomBar>
  </template>

  <template v-else-if="game.dayStep === 'hunter'">
    <section class="card">
      <p class="eyebrow">{{ $t('day.skillCheck') }}</p>
      <p class="ask">{{ $t('log.hunterAsk', { name: game.nameOf(game.pendingHunter) }) }}</p>
      <PlayerGrid :players="game.alivePlayers" @pick="shoot" />
      <button class="btn ghost spaced" @click="shoot(null)">{{ $t('day.noShoot') }}</button>
      <p class="tiny spaced">{{ $t('day.readAloud') }}</p>
    </section>

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost" @click="game.undo()">
        {{ $t('common.undo') }}
      </button>
    </BottomBar>
  </template>

  <template v-else-if="game.dayStep === 'speech'">
    <section class="card">
      <p class="eyebrow">
        {{ $t('day.speeches', { i: game.speechIndex + 1, n: game.alivePlayers.length }) }}
      </p>
      <p class="speaker">{{ speaker?.name }}</p>

      <template v-if="game.options.speechMode !== 'none'">
        <p class="timer" :class="{ low: timer.low.value && timer.running.value }">
          {{ timer.running.value || timer.seconds.value > 0 ? timer.label.value : '—' }}
        </p>
        <div class="btn-row">
          <button v-if="timer.running.value" class="btn" @click="timer.stop()">
            {{ $t('day.pause') }}
          </button>
          <button
            v-else
            class="btn"
            @click="timer.seconds.value > 0 ? timer.resume() : startSpeech()"
          >
            {{ timer.seconds.value > 0 ? $t('day.resume') : $t('day.startTimer') }}
          </button>
          <button class="btn" @click="game.nextSpeaker()">{{ $t('day.nextSpeaker') }}</button>
        </div>
      </template>
      <button v-else class="btn" @click="game.nextSpeaker()">{{ $t('day.nextSpeaker') }}</button>
    </section>

    <button class="btn ghost spaced" @click="eventSheet = 'menu'">{{ $t('day.events') }}</button>

    <BottomBar>
      <button class="btn ghost back" @click="game.toVote()">{{ $t('day.skip') }}</button>
      <button class="btn primary" @click="game.toVote()">{{ $t('day.toVote') }}</button>
    </BottomBar>
  </template>

  <template v-else>
    <section class="card">
      <p class="eyebrow">{{ $t('day.voteResult') }}</p>
      <p class="muted">{{ $t('day.pickVoted') }}</p>
      <PlayerGrid
        :players="game.alivePlayers"
        :selected="game.voteTarget"
        @pick="game.chooseVote"
      />
      <p v-if="noVoteRight.length" class="tiny spaced">
        {{ $t('day.idiotNoRight', { names: noVoteRight.map((p) => p.name) }) }}
      </p>
      <button class="btn ghost spaced" @click="game.chooseVote(null)">
        {{ $t('day.tieButton') }}
      </button>
    </section>

    <button class="btn ghost spaced" @click="eventSheet = 'menu'">{{ $t('day.events') }}</button>

    <BottomBar>
      <button v-if="game.canUndo" class="btn ghost back" @click="game.undo()">
        {{ $t('common.undo') }}
      </button>
      <button class="btn primary" :disabled="!game.voteChosen" @click="confirmVote()">
        {{ $t('day.confirmVote') }}
      </button>
    </BottomBar>
  </template>

  <div v-if="eventSheet !== 'none'" class="scrim" @click.self="closeSheet()">
    <div class="sheet">
      <template v-if="eventSheet === 'menu'">
        <h2>{{ $t('day.events') }}</h2>
        <p class="tiny">{{ $t('day.eventsNote') }}</p>
        <button class="btn spaced" @click="eventSheet = 'detonate'">
          {{ $t('day.detonateBtn') }}
        </button>
        <!-- the board is public, so hiding this when no knight was dealt leaks nothing;
             a dead knight keeps it, or its disappearing would announce the death -->
        <button v-if="game.roleExists('knight')" class="btn spaced" @click="eventSheet = 'knight'">
          {{ $t('day.duelBtn') }}
        </button>
        <button class="btn ghost spaced" @click="closeSheet()">{{ $t('common.cancel') }}</button>
      </template>

      <template v-else-if="eventSheet === 'detonate'">
        <h2>{{ $t('day.whoDetonated') }}</h2>
        <p class="tiny">{{ $t('day.detonateNote') }}</p>
        <PlayerGrid :players="game.alivePlayers" @pick="chooseDetonator" />
        <p v-if="sheetError" class="tiny blood spaced">{{ sheetError }}</p>
        <button class="btn ghost spaced" @click="closeSheet()">{{ $t('common.cancel') }}</button>
      </template>

      <template v-else-if="eventSheet === 'detonateTake'">
        <h2>{{ $t('day.takeWho') }}</h2>
        <p class="tiny">{{ $t('day.takeNote') }}</p>
        <PlayerGrid
          :players="game.alivePlayers.filter((p) => p.id !== detonator)"
          @pick="confirmDetonateTake"
        />
        <button class="btn ghost spaced" @click="confirmDetonateTake(null)">
          {{ $t('day.takeNobody') }}
        </button>
      </template>

      <template v-else-if="eventSheet === 'knight'">
        <h2>{{ $t('day.whoKnight') }}</h2>
        <p class="tiny">{{ $t('day.knightNote') }}</p>
        <PlayerGrid :players="game.alivePlayers" @pick="chooseKnight" />
        <p v-if="sheetError" class="tiny blood spaced">{{ sheetError }}</p>
        <button class="btn ghost spaced" @click="closeSheet()">{{ $t('common.cancel') }}</button>
      </template>

      <template v-else>
        <h2>{{ $t('day.duelWho') }}</h2>
        <p class="tiny">{{ $t('day.duelNote') }}</p>
        <PlayerGrid
          :players="game.alivePlayers.filter((p) => p.role !== 'knight')"
          @pick="confirmDuel"
        />
        <button class="btn ghost spaced" @click="closeSheet()">{{ $t('common.cancel') }}</button>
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
