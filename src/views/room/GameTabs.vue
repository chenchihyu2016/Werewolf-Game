<script setup lang="ts">
import { computed, ref } from 'vue'
import { ROLES } from '../../game/roles'
import type { RoleKey } from '../../game/types'
import type { GameView } from '../../../worker/src/engine'

const props = defineProps<{ game: GameView; tab: 'votes' | 'notes' | 'role' | 'roster' }>()
const notes = defineModel<string>('notes', { required: true })

const nameOf = (id: number | null) => props.game.players.find((x) => x.id === id)?.name ?? '—'
const role = computed(() => ROLES[props.game.me.role])
const showRole = ref(false)

function outcome(i: number) {
  const v = props.game.votes[i]
  if (v.out !== null) return `${nameOf(v.out)} 出局`
  const next = props.game.votes[i + 1]
  return next?.pk && next.day === v.day ? '平票，進入 PK' : '無人出局'
}

const roleColor = (key: RoleKey) => {
  const def = ROLES[key]
  if (def.team === 'wolf') return 'var(--blood)'
  return def.god ? 'var(--violet)' : 'var(--sage)'
}

const STEP_NAME: Record<string, string> = {
  open: '天黑',
  cupid: '丘比特',
  guard: '守衛',
  wolf: '狼人',
  wolfBeauty: '狼美人',
  witch: '女巫',
  seer: '預言家',
  gravekeeper: '守墓人',
}

const watchLines = computed(() => {
  const w = props.game.watch
  if (!w) return []
  const a = w.actions
  const picks = Object.entries(w.wolfPicks)
    .map(([id, t]) => `${nameOf(Number(id))}→${t === null ? '空刀' : nameOf(t)}`)
    .join('、')
  return [
    w.step ? `目前步驟：${STEP_NAME[w.step] ?? w.step}` : '',
    w.lovers ? `情侶：${nameOf(w.lovers[0])}、${nameOf(w.lovers[1])}` : '',
    w.charmed !== null ? `被魅惑：${nameOf(w.charmed)}` : '',
    a.guardTarget !== null ? `守衛守護：${nameOf(a.guardTarget)}` : '',
    picks ? `狼人選擇：${picks}` : '',
    a.wolfTarget !== null ? `狼人鎖定：${nameOf(a.wolfTarget)}` : '',
    a.witchSave ? '女巫使用解藥' : '',
    a.witchPoison !== null ? `女巫毒：${nameOf(a.witchPoison)}` : '',
    a.seerTarget !== null ? `預言家查驗：${nameOf(a.seerTarget)}` : '',
    `女巫剩餘：${w.witchStock.antidote ? '解藥' : ''}${w.witchStock.poison ? '毒藥' : ''}` +
      (w.witchStock.antidote || w.witchStock.poison ? '' : '無'),
  ].filter(Boolean)
})
</script>

<template>
  <section v-if="tab === 'votes'" class="card">
    <p class="eyebrow">投票紀錄表</p>
    <p v-if="!game.votes.length" class="muted no-m">還沒有投票紀錄。</p>
    <div v-for="(v, i) in game.votes" :key="i" class="vote">
      <p class="vote-head">
        第 {{ v.day }} 天{{ v.pk ? '・PK' : '' }}
        <span class="out">{{ outcome(i) }}</span>
      </p>
      <p v-for="id in v.voters" :key="id" class="tiny row">
        <span>{{ nameOf(id) }}</span>
        <span>
          →
          {{
            !(id in v.ballots)
              ? '逾時未投'
              : v.ballots[id] === null
                ? '棄票'
                : nameOf(v.ballots[id])
          }}
        </span>
      </p>
    </div>
  </section>

  <section v-else-if="tab === 'notes'" class="card">
    <p class="eyebrow">筆記</p>
    <p class="tiny">只存在這支手機上，其他人看不到。</p>
    <textarea v-model="notes" class="notes" rows="14" placeholder="記下你的推理、誰說了什麼…" />
  </section>

  <section v-else-if="tab === 'role'" class="card">
    <p class="eyebrow">我的身分</p>
    <button v-if="!showRole" class="btn" @click="showRole = true">顯示我的身分</button>
    <template v-else>
      <p class="rolebig" :style="{ color: roleColor(game.me.role) }">{{ role.name }}</p>
      <p class="tiny">{{ role.summary }}</p>
      <p class="tiny strategy"><b>建議打法</b>{{ role.strategy }}</p>
      <template v-if="role.advanced?.length">
        <p class="tiny strategy"><b>進階打法</b></p>
        <template v-for="(tip, i) in role.advanced" :key="i">
          <p v-if="typeof tip === 'string'" class="tiny tip">・{{ tip }}</p>
          <p v-else class="tiny tip caution">・高階技巧，請小心使用：{{ tip.caution }}</p>
        </template>
      </template>
      <p v-for="(line, i) in game.me.secrets" :key="i" class="secret">{{ line }}</p>
      <button class="btn ghost spaced" @click="showRole = false">隱藏</button>
    </template>
  </section>

  <section v-else class="card">
    <p class="eyebrow">查看名單</p>
    <p class="tiny">你已出局，可以看到所有人的身分與夜晚行動，但請不要透露給還在場上的人。</p>
    <div v-for="x in game.players" :key="x.id" class="row line">
      <span class="seat">{{ x.seat }}</span>
      <span class="nm" :class="{ dead: !x.alive }">{{ x.name }}</span>
      <span v-if="x.role" :style="{ color: roleColor(x.role) }">{{ ROLES[x.role].name }}</span>
    </div>
    <template v-if="watchLines.length">
      <p class="eyebrow spaced">今晚</p>
      <p v-for="(line, i) in watchLines" :key="i" class="tiny no-m">{{ line }}</p>
    </template>
  </section>
</template>

<style scoped>
.no-m {
  margin: 0;
}

.spaced {
  margin-top: 14px;
}

.vote {
  padding: 10px 0;
  border-bottom: 1px solid var(--line-soft);
}

.vote-head {
  display: flex;
  justify-content: space-between;
  margin: 0 0 6px;
  font-size: 14px;
}

.out {
  color: var(--gold);
}

.row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin: 2px 0;
}

.line {
  padding: 6px 0;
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

.notes {
  width: 100%;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--text);
  font-family: inherit;
  font-size: 15px;
  line-height: 1.6;
  resize: vertical;
}

.rolebig {
  margin: 0 0 6px;
  font-family: var(--serif);
  font-size: 34px;
}

.strategy b {
  display: block;
  margin-top: 10px;
  color: var(--muted);
}

.tip {
  margin: 4px 0 0;
}

.caution {
  color: var(--pink);
}

.secret {
  margin: 8px 0 0;
  color: var(--gold);
  font-size: 14px;
}
</style>
