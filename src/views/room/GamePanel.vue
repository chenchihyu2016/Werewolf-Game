<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ROLES } from '../../game/roles'
import type { RoleKey } from '../../game/types'
import type { ClientMessage, RoomView } from '../../../worker/src/lobby'
import type { Action, GameView } from '../../../worker/src/engine'
import { setVoiceVolume, useSpeech } from '../../composables/useSpeech'
import { setMusicVolume, useHowl } from '../../composables/useHowl'
import { useWakeLock } from '../../composables/useWakeLock'
import BottomBar from '../../components/BottomBar.vue'
import RevealCard from '../../components/RevealCard.vue'
import PlayerGrid from '../../components/PlayerGrid.vue'
import GameTabs from './GameTabs.vue'

const props = defineProps<{ view: RoomView; isHost: boolean; storageSlot: string }>()
const emit = defineEmits<{ send: [msg: ClientMessage] }>()

const g = computed(() => props.view.game as GameView)
const p = computed(() => g.value.prompt)
const act = (a: Action) => emit('send', { t: 'act', a })
const nameOf = (id: number | null) => g.value.players.find((x) => x.id === id)?.name ?? '—'
const alive = computed(() => g.value.players.filter((x) => x.alive))
const only = (ids: number[]) => g.value.players.filter((x) => ids.includes(x.id))
const latest = computed(() => g.value.log[g.value.log.length - 1] ?? '')
const myRole = computed(() => ROLES[g.value.me.role])

const roleColor = (role: RoleKey) => {
  const def = ROLES[role]
  if (def.team === 'wolf') return 'var(--blood)'
  return def.god ? 'var(--violet)' : 'var(--sage)'
}

const label = computed(() => {
  const s = g.value.stage.k
  if (s === 'deal') return '發牌'
  if (s === 'result') return '結算'
  if (s === 'night') return `第 ${g.value.night} 夜`
  return `第 ${g.value.night} 天`
})

const now = ref(Date.now())
const clock = setInterval(() => (now.value = Date.now()), 500)
// ponytail: trusts the phone clock, add a server-time offset if phones drift
const remaining = computed(() =>
  g.value.deadline === null ? null : Math.max(0, Math.ceil((g.value.deadline - now.value) / 1000)),
)

const AUDIO_KEY = `werewolf:mp-audio${props.storageSlot ? `:${props.storageSlot}` : ''}`
function loadAudio() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUDIO_KEY) ?? 'null')
    if (saved) return saved as { voice: number; music: number }
  } catch {}
  return props.isHost ? { voice: 100, music: 50 } : { voice: 0, music: 0 }
}
const audio = ref(loadAudio())
const audioOpen = ref(false)
watch(
  audio,
  (a) => {
    setVoiceVolume(a.voice)
    setMusicVolume(a.music)
    try {
      localStorage.setItem(AUDIO_KEY, JSON.stringify(a))
    } catch {}
  },
  { deep: true, immediate: true },
)

const { say } = useSpeech()
const howl = useHowl()
const wakeLock = useWakeLock()
let spoken = g.value.log.length
watch(
  () => g.value.log.length,
  (len) => {
    g.value.log.slice(spoken, len).forEach((line) => say(line, audio.value.voice > 0))
    spoken = len
  },
)
watch(
  () => g.value.stage.k === 'night',
  (night) => {
    if (night) void howl.play(audio.value.music > 0, 'piano')
    else howl.fadeOut(4000)
  },
  { immediate: true },
)
onMounted(() => void wakeLock.request())
onBeforeUnmount(() => {
  clearInterval(clock)
  howl.stop()
  void wakeLock.release()
})

const needsAction = computed(() => {
  const x = p.value
  if (!x || g.value.acted) return false
  if (x.k === 'ready') return !x.done
  if (x.k === 'vote') return x.chosen === undefined
  return true
})

type Tab = 'game' | 'votes' | 'notes' | 'role' | 'roster'
const tab = ref<Tab>('game')
const tabs = computed(() => {
  const list: { key: Tab; label: string }[] = [
    { key: 'game', label: needsAction.value ? '遊戲 ●' : '遊戲' },
    { key: 'votes', label: '投票紀錄' },
    { key: 'notes', label: '筆記' },
    { key: 'role', label: '我的身分' },
  ]
  if (g.value.observer && g.value.stage.k !== 'result')
    list.push({ key: 'roster', label: '查看名單' })
  return list
})
watch(
  () => g.value.observer,
  (on) => {
    if (!on && tab.value === 'roster') tab.value = 'game'
  },
)

const NOTES_KEY = `werewolf:notes${props.storageSlot ? `:${props.storageSlot}` : ''}`
const gameKey = `${props.view.code}:${props.view.round}`
let saved = { key: gameKey, text: '' }
try {
  saved = JSON.parse(localStorage.getItem(NOTES_KEY) ?? 'null') ?? saved
} catch {}
const notes = ref(saved.text)
const askReset = ref(saved.key !== gameKey && saved.text.trim() !== '')
function saveNotes(key = gameKey) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify({ key, text: notes.value }))
  } catch {}
}
watch(notes, () => saveNotes(askReset.value ? saved.key : gameKey))
function resetNotes(clear: boolean) {
  if (clear) notes.value = ''
  askReset.value = false
  saveNotes()
}

const lovers = ref<number[]>([])
const witchSave = ref(false)
const witchPoison = ref<number | null>(null)
const decoy = ref<number | null>(null)
const eventSheet = ref<'none' | 'detonate' | 'duel'>('none')
const confirmEnd = ref(false)
watch(
  () => [g.value.stage.k, g.value.stage.step, g.value.night],
  () => {
    lovers.value = []
    witchSave.value = false
    witchPoison.value = null
    decoy.value = null
    eventSheet.value = 'none'
  },
)

function pickLover(id: number) {
  lovers.value = lovers.value.includes(id)
    ? lovers.value.filter((x) => x !== id)
    : [...lovers.value, id].slice(-2)
}

const wolfLine = computed(() => {
  if (p.value?.k !== 'wolf') return ''
  return Object.entries(p.value.picks)
    .map(([id, t]) => `${nameOf(Number(id))} → ${t === null ? '空刀' : nameOf(t)}`)
    .join('、')
})

function detonate(take: number | null) {
  eventSheet.value = 'none'
  act({ t: 'detonate', take })
}
</script>

<template>
  <header class="bar">
    <span class="phase" :class="g.stage.k">
      <span class="dot" />
      {{ label }}
    </span>
    <span v-if="remaining !== null" class="count">{{ remaining }} 秒</span>
    <span class="spacer" />
    <button
      class="icon"
      :class="{ on: audio.voice > 0 || audio.music > 0 }"
      @click="audioOpen = true"
    >
      音量
    </button>
    <button
      v-if="isHost && g.stage.k !== 'result'"
      class="icon"
      @click="emit('send', { t: 'skip' })"
    >
      強制下一步
    </button>
    <button v-if="isHost" class="icon warn" @click="confirmEnd = true">結束</button>
  </header>

  <nav class="tabs">
    <button v-for="t in tabs" :key="t.key" :class="{ sel: tab === t.key }" @click="tab = t.key">
      {{ t.label }}
    </button>
  </nav>

  <GameTabs v-if="tab !== 'game'" v-model:notes="notes" :game="g" :tab="tab" />

  <div v-else class="stack">
    <RevealCard v-if="g.stage.k !== 'result'" prompt="點一下查看你的身分" hint="再點一下即隱藏">
      <p class="rolebig" :style="{ color: roleColor(g.me.role) }">{{ myRole.name }}</p>
      <p class="tiny">{{ myRole.summary }}</p>
      <p v-for="(line, i) in g.me.secrets" :key="i" class="secret">{{ line }}</p>
    </RevealCard>

    <section v-if="g.stage.k === 'deal'" class="card">
      <p class="muted no-m">
        確認旁邊的人看不到螢幕，再點一下上方卡片查看身分。看完記得再點一下蓋起來。
      </p>
      <button
        v-if="p?.k === 'ready'"
        class="btn primary spaced"
        :disabled="p.done"
        @click="act({ t: 'ready' })"
      >
        {{ p.done ? '已確認，等待其他玩家' : '我看完了' }}
      </button>
    </section>

    <template v-else-if="g.stage.k === 'night'">
      <section class="card">
        <p class="script">{{ latest }}</p>
      </section>

      <section v-if="!g.me.alive" class="card">
        <p class="muted no-m">你已出局，請保持安靜。</p>
      </section>

      <section v-else-if="p && g.acted" class="card">
        <p class="muted no-m">
          {{ p.k === 'wolf' ? '狼人意見一致，已鎖定目標。' : '已送出，請閉上眼睛等待。' }}
        </p>
        <p v-if="p.k === 'seer'" class="secret">{{ g.me.secrets[g.me.secrets.length - 1] }}</p>
      </section>

      <section v-else-if="p?.k === 'lovers'" class="card">
        <p class="eyebrow">連結哪兩位成為情侶</p>
        <PlayerGrid :players="only(p.options)" :selected-ids="lovers" @pick="pickLover" />
        <button
          class="btn primary spaced"
          :disabled="lovers.length !== 2"
          @click="act({ t: 'lovers', ids: lovers })"
        >
          確認連結
        </button>
      </section>

      <section v-else-if="p?.k === 'guard'" class="card">
        <p class="eyebrow">今晚守護誰</p>
        <PlayerGrid
          :players="only(p.options)"
          :disabled-ids="p.blocked === null ? [] : [p.blocked]"
          @pick="act({ t: 'guard', target: $event })"
        />
        <p v-if="p.blocked !== null" class="tiny spaced">
          上一晚守護的是 {{ nameOf(p.blocked) }}，今晚不能重複。
        </p>
        <button class="btn ghost spaced" @click="act({ t: 'guard', target: null })">
          今晚不守護任何人
        </button>
      </section>

      <section v-else-if="p?.k === 'wolf'" class="card">
        <p class="eyebrow">今晚擊殺誰</p>
        <p class="tiny">全部狼人選同一個目標才會鎖定。時間到時取多數，平手則空刀。</p>
        <PlayerGrid
          :players="only(p.options)"
          :selected="p.picks[view.you] ?? null"
          @pick="act({ t: 'wolf', target: $event })"
        />
        <p v-if="wolfLine" class="tiny spaced">目前選擇：{{ wolfLine }}</p>
        <button class="btn ghost spaced" @click="act({ t: 'wolf', target: null })">
          空刀（今晚不殺人）
        </button>
      </section>

      <section v-else-if="p?.k === 'charm'" class="card">
        <p class="eyebrow">今晚魅惑誰</p>
        <p class="tiny">你死亡時，被魅惑的人會殉情。</p>
        <PlayerGrid :players="only(p.options)" @pick="act({ t: 'charm', target: $event })" />
        <p v-if="p.current !== null" class="tiny spaced">
          目前被魅惑的是 {{ nameOf(p.current) }}。
        </p>
        <button class="btn ghost spaced" @click="act({ t: 'charm', target: null })">
          今晚不更換魅惑對象
        </button>
      </section>

      <section v-else-if="p?.k === 'witch'" class="card">
        <p class="eyebrow">解藥</p>
        <p v-if="p.victim === null" class="muted">
          {{ p.canSave ? '' : '解藥已經用掉，或今晚狼人沒有擊殺任何人。' }}
        </p>
        <template v-else>
          <p class="muted">
            今晚被擊殺的是 <b class="blood">{{ nameOf(p.victim) }}</b
            >。
          </p>
          <p v-if="!p.canSave" class="tiny blood">依規則，你今晚不能用解藥救這個人。</p>
          <div v-else class="btn-row">
            <button class="btn" :class="{ primary: witchSave }" @click="witchSave = true">
              使用解藥
            </button>
            <button class="btn" :class="{ primary: !witchSave }" @click="witchSave = false">
              不使用
            </button>
          </div>
        </template>
        <p class="eyebrow spaced">毒藥</p>
        <p v-if="!p.canPoison" class="muted no-m">毒藥已經用掉了。</p>
        <p v-else-if="witchSave && p.noDouble" class="muted no-m">已使用解藥，同一晚不能再下毒。</p>
        <template v-else>
          <PlayerGrid
            :players="only(p.options)"
            :selected="witchPoison"
            @pick="witchPoison = witchPoison === $event ? null : $event"
          />
        </template>
        <button
          class="btn primary spaced"
          @click="
            act({
              t: 'witch',
              save: witchSave,
              poison: witchSave && p.noDouble ? null : witchPoison,
            })
          "
        >
          確認
        </button>
      </section>

      <section v-else-if="p?.k === 'seer'" class="card">
        <p class="eyebrow">今晚查驗誰</p>
        <PlayerGrid :players="only(p.options)" @pick="act({ t: 'seer', target: $event })" />
      </section>

      <section v-else class="card">
        <p class="muted">
          請閉上眼睛。下面的名字可以隨意點，不會有任何效果，旁人也看不出你有沒有身分。
        </p>
        <PlayerGrid :players="alive" :selected="decoy" @pick="decoy = $event" />
      </section>
    </template>

    <section v-else-if="g.stage.k === 'dawn' || g.stage.k === 'dusk'" class="card">
      <p class="script">{{ latest }}</p>
    </section>

    <section v-else-if="g.stage.k === 'hunter'" class="card">
      <template v-if="p?.k === 'shoot'">
        <p class="eyebrow">你要開槍帶走誰</p>
        <PlayerGrid :players="only(p.options)" @pick="act({ t: 'shoot', target: $event })" />
        <button class="btn ghost spaced" @click="act({ t: 'shoot', target: null })">不開槍</button>
      </template>
      <p v-else class="muted no-m">等待 {{ nameOf(g.stage.speaker) }} 決定是否發動技能。</p>
    </section>

    <section v-else-if="g.stage.k === 'lastWords' || g.stage.k === 'speech'" class="card">
      <p class="eyebrow">
        {{ g.stage.k === 'lastWords' ? '遺言' : g.stage.pk ? 'PK 發言' : '輪流發言' }}
      </p>
      <p class="speaker">{{ nameOf(g.stage.speaker) }}</p>
      <p v-if="g.stage.order.length" class="tiny order">
        <span v-for="id in g.stage.order" :key="id" :class="{ now: id === g.stage.speaker }">
          {{ nameOf(id) }}
        </span>
      </p>
      <button v-if="p?.k === 'speak'" class="btn primary spaced" @click="act({ t: 'done' })">
        發言結束
      </button>
    </section>

    <section v-else-if="g.stage.k === 'vote'" class="card">
      <p class="eyebrow">{{ g.stage.pk ? 'PK 投票' : '投票放逐' }}</p>
      <template v-if="p?.k === 'vote'">
        <PlayerGrid
          :players="only(p.options)"
          :selected="p.chosen ?? null"
          @pick="act({ t: 'vote', target: $event })"
        />
        <button
          class="btn ghost spaced"
          :class="{ chosen: p.chosen === null }"
          @click="act({ t: 'vote', target: null })"
        >
          {{ p.chosen === null ? '已選擇棄票' : '棄票' }}
        </button>
      </template>
      <p v-else class="muted no-m">你這一輪沒有投票權。</p>
      <p class="tiny spaced">
        已投票 {{ g.stage.voted }} / {{ g.stage.voters }}，全部投完後同時公布。
      </p>
    </section>

    <section v-else-if="g.stage.k === 'result'" class="result-panel">
      <p class="big" :class="g.winner === 'good' ? 'good' : 'wolf'">
        {{
          g.winner === 'good'
            ? '好人陣營獲勝'
            : g.winner === 'wolf'
              ? '狼人陣營獲勝'
              : '情侶與丘比特獲勝'
        }}
      </p>
      <p class="muted reason">{{ g.winReason }}</p>
      <div v-for="x in g.players" :key="x.id" class="line">
        <span class="seat">{{ x.seat }}</span>
        <span class="nm" :class="{ dead: !x.alive }">{{ x.name }}</span>
        <span v-if="x.role" :style="{ color: roleColor(x.role) }">{{ ROLES[x.role].name }}</span>
      </div>
    </section>

    <div v-if="g.events.detonate || g.events.duel" class="btn-row">
      <button v-if="g.events.detonate" class="btn danger" @click="eventSheet = 'detonate'">
        自爆
      </button>
      <button v-if="g.events.duel" class="btn" @click="eventSheet = 'duel'">騎士決鬥</button>
    </div>

    <section class="card">
      <p class="eyebrow">公告</p>
      <p
        v-for="(line, i) in g.log.slice(-6).reverse()"
        :key="g.log.length - i"
        class="tiny logline"
      >
        {{ line }}
      </p>
    </section>

    <section class="card">
      <p class="eyebrow">玩家</p>
      <PlayerGrid :players="g.players" />
    </section>
  </div>

  <BottomBar v-if="isHost && g.stage.k === 'result'">
    <button class="btn primary" @click="emit('send', { t: 'again' })">再來一局</button>
  </BottomBar>

  <div v-if="eventSheet !== 'none'" class="scrim" @click.self="eventSheet = 'none'">
    <div class="sheet">
      <template v-if="eventSheet === 'detonate' && g.events.detonate">
        <h2>確定要自爆？</h2>
        <p class="tiny">自爆後當天不再投票，直接進入黑夜。</p>
        <template v-if="g.events.detonate.take">
          <p class="eyebrow spaced">要帶走誰</p>
          <PlayerGrid :players="only(g.events.detonate.take)" @pick="detonate($event)" />
        </template>
        <button class="btn danger spaced" @click="detonate(null)">
          {{ g.events.detonate.take ? '自爆，不帶走任何人' : '確定自爆' }}
        </button>
      </template>
      <template v-else-if="eventSheet === 'duel' && g.events.duel">
        <h2>要和誰決鬥？</h2>
        <p class="tiny">對方是狼人則對方出局，是好人則你出局。每局只能決鬥一次。</p>
        <PlayerGrid
          :players="only(g.events.duel)"
          @pick="((eventSheet = 'none'), act({ t: 'duel', target: $event }))"
        />
      </template>
      <button class="btn ghost spaced" @click="eventSheet = 'none'">取消</button>
    </div>
  </div>

  <div v-if="askReset" class="scrim">
    <div class="sheet">
      <h2>新的一局開始了</h2>
      <p class="muted">要清空上一局的筆記嗎？</p>
      <div class="btn-row">
        <button class="btn ghost" @click="resetNotes(false)">保留</button>
        <button class="btn primary" @click="resetNotes(true)">清空</button>
      </div>
    </div>
  </div>

  <div v-if="audioOpen" class="scrim" @click.self="audioOpen = false">
    <div class="sheet">
      <h2>這支手機的音量</h2>
      <p class="tiny">同一個場地時，只開主持人那支手機就好。遠端時每個人都打開。</p>
      <label class="vol">
        <span>語音</span>
        <input v-model.number="audio.voice" type="range" min="0" max="100" step="5" />
        <span class="num">{{ audio.voice }}</span>
      </label>
      <label class="vol">
        <span>配樂</span>
        <input v-model.number="audio.music" type="range" min="0" max="100" step="5" />
        <span class="num">{{ audio.music }}</span>
      </label>
      <button class="btn" @click="audioOpen = false">完成</button>
    </div>
  </div>

  <div v-if="confirmEnd" class="scrim" @click.self="confirmEnd = false">
    <div class="sheet">
      <h2>結束這一局？</h2>
      <p class="muted">所有人會回到房間，座位保留，這局的進度會消失。</p>
      <div class="btn-row">
        <button class="btn ghost" @click="confirmEnd = false">取消</button>
        <button class="btn danger" @click="((confirmEnd = false), emit('send', { t: 'again' }))">
          確定結束
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bar {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
  padding: 12px 0 10px;
  background: var(--ground);
}

.phase {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--serif);
  font-size: 17px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--gold);
}

.phase.night .dot {
  background: #6e7bc4;
}

.count {
  color: var(--faint);
  font-family: var(--mono);
  font-size: 13px;
}

.spacer {
  flex: 1;
}

.icon {
  padding: 7px 9px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--muted);
  font-size: 12.5px;
  white-space: nowrap;
}

.icon.on {
  border-color: var(--gold-dim);
  color: var(--gold);
}

.icon.warn {
  border-color: #5a2a30;
  color: var(--blood);
}

.tabs {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  margin-bottom: 14px;
}

.tabs button {
  flex: 1 0 auto;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
  white-space: nowrap;
}

.tabs button.sel {
  border-color: var(--gold);
  color: var(--gold);
}

.no-m {
  margin: 0;
}

.spaced {
  margin-top: 12px;
}

.blood {
  color: var(--blood);
}

.rolebig {
  margin: 0 0 6px;
  font-family: var(--serif);
  font-size: 34px;
}

.secret {
  margin: 8px 0 0;
  color: var(--gold);
  font-size: 14px;
}

.script {
  margin: 0;
  font-family: var(--serif);
  font-size: 21px;
  line-height: 1.5;
}

.speaker {
  margin: 4px 0 0;
  font-family: var(--serif);
  font-size: 32px;
  text-align: center;
}

.order {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
}

.order .now {
  color: var(--gold);
}

.chosen {
  border-color: var(--gold);
  color: var(--gold);
}

.reason {
  margin: 4px 0 12px;
}

.logline {
  margin: 4px 0 0;
}

.line {
  display: flex;
  gap: 10px;
  padding: 6px 0;
  text-align: left;
}

.line .seat {
  width: 2ch;
  color: var(--faint);
  font-family: var(--mono);
}

.line .nm {
  flex: 1;
}

.line .dead {
  opacity: 0.45;
  text-decoration: line-through;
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

.vol {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 14px 0;
}

.vol input {
  flex: 1;
  accent-color: var(--gold);
}

.num {
  width: 3ch;
  font-family: var(--mono);
  text-align: right;
}
</style>
