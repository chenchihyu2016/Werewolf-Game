<script setup lang="ts">
import { computed, ref } from 'vue'
import { ROLES } from '../../game/roles'
import type { RoleKey } from '../../game/types'
import type { GameView } from '../../../worker/src/engine'
import { t, tm } from '../../i18n'

const props = defineProps<{ game: GameView; tab: 'votes' | 'notes' | 'role' | 'roster' }>()
const notes = defineModel<string>('notes', { required: true })

const nameOf = (id: number | null) => props.game.players.find((x) => x.id === id)?.name ?? '—'
const role = computed(() => props.game.me.role)
const advanced = computed(() =>
  tm<(string | { caution: string })[] | undefined>(`roles.${role.value}.advanced`),
)
const showRole = ref(false)

function outcome(i: number) {
  const v = props.game.votes[i]
  if (v.out !== null) return t('tabs.out', { name: nameOf(v.out) })
  const next = props.game.votes[i + 1]
  return next?.pk && next.day === v.day ? t('tabs.toPk') : t('tabs.nobodyOut')
}

const roleColor = (key: RoleKey) => {
  const def = ROLES[key]
  if (def.team === 'wolf') return 'var(--blood)'
  return def.god ? 'var(--violet)' : 'var(--sage)'
}

const stepName = (step: string) => (step === 'open' ? t('tabs.nightfall') : t(`roles.${step}.name`))

const watchLines = computed(() => {
  const w = props.game.watch
  if (!w) return []
  const a = w.actions
  const picks = Object.entries(w.wolfPicks)
    .map(
      ([id, target]) =>
        `${nameOf(Number(id))}→${target === null ? t('tabs.noKill') : nameOf(target)}`,
    )
    .join(t('list'))
  const stock = [
    w.witchStock.antidote && t('night.antidote'),
    w.witchStock.poison && t('night.poison'),
  ]
    .filter(Boolean)
    .join(t('list'))
  return [
    w.step ? t('tabs.step', { step: stepName(w.step) }) : '',
    w.lovers ? t('tabs.lovers', { names: [nameOf(w.lovers[0]), nameOf(w.lovers[1])] }) : '',
    w.charmed !== null ? t('tabs.charmed', { name: nameOf(w.charmed) }) : '',
    a.guardTarget !== null ? t('tabs.guard', { name: nameOf(a.guardTarget) }) : '',
    picks ? t('tabs.wolfPicks', { picks }) : '',
    a.wolfTarget !== null ? t('tabs.wolfLocked', { name: nameOf(a.wolfTarget) }) : '',
    a.witchSave ? t('tabs.witchSave') : '',
    a.witchPoison !== null ? t('tabs.witchPoison', { name: nameOf(a.witchPoison) }) : '',
    a.seerTarget !== null ? t('tabs.seer', { name: nameOf(a.seerTarget) }) : '',
    t('tabs.witchLeft', { stock: stock || t('tabs.none') }),
  ].filter(Boolean)
})
</script>

<template>
  <section v-if="tab === 'votes'" class="card">
    <p class="eyebrow">{{ $t('tabs.votesTitle') }}</p>
    <p v-if="!game.votes.length" class="muted no-m">{{ $t('tabs.noVotes') }}</p>
    <div v-for="(v, i) in game.votes" :key="i" class="vote">
      <p class="vote-head">
        {{ $t('dayLabel', { n: v.day }) }}{{ v.pk ? '・PK' : '' }}
        <span class="out">{{ outcome(i) }}</span>
      </p>
      <p v-for="id in v.voters" :key="id" class="tiny row">
        <span>{{ nameOf(id) }}</span>
        <span>
          →
          {{
            !(id in v.ballots)
              ? $t('tabs.timeout')
              : v.ballots[id] === null
                ? $t('tabs.abstain')
                : nameOf(v.ballots[id])
          }}
        </span>
      </p>
    </div>
  </section>

  <section v-else-if="tab === 'notes'" class="card">
    <p class="eyebrow">{{ $t('tabs.notes') }}</p>
    <p class="tiny">{{ $t('tabs.notesNote') }}</p>
    <textarea v-model="notes" class="notes" rows="14" :placeholder="$t('tabs.notesPlaceholder')" />
  </section>

  <section v-else-if="tab === 'role'" class="card">
    <p class="eyebrow">{{ $t('tabs.myRole') }}</p>
    <button v-if="!showRole" class="btn" @click="showRole = true">{{ $t('tabs.showRole') }}</button>
    <template v-else>
      <p class="rolebig" :style="{ color: roleColor(role) }">{{ $t(`roles.${role}.name`) }}</p>
      <p class="tiny">{{ $t(`roles.${role}.summary`) }}</p>
      <p class="tiny strategy">
        <b>{{ $t('rules.strategy') }}</b
        >{{ $t(`roles.${role}.strategy`) }}
      </p>
      <template v-if="advanced?.length">
        <p class="tiny strategy">
          <b>{{ $t('tabs.advanced') }}</b>
        </p>
        <template v-for="(tip, i) in advanced" :key="i">
          <p v-if="typeof tip === 'string'" class="tiny tip">・{{ tip }}</p>
          <p v-else class="tiny tip caution">・{{ $t('tabs.caution', { tip: tip.caution }) }}</p>
        </template>
      </template>
      <p v-for="(line, i) in game.me.secrets" :key="i" class="secret">{{ $t(line) }}</p>
      <button class="btn ghost spaced" @click="showRole = false">{{ $t('tabs.hide') }}</button>
    </template>
  </section>

  <section v-else class="card">
    <p class="eyebrow">{{ $t('tabs.roster') }}</p>
    <p class="tiny">{{ $t('tabs.rosterNote') }}</p>
    <div v-for="x in game.players" :key="x.id" class="row line">
      <span class="seat">{{ x.seat }}</span>
      <span class="nm" :class="{ dead: !x.alive }">{{ x.name }}</span>
      <span v-if="x.role" :style="{ color: roleColor(x.role) }">{{
        $t(`roles.${x.role}.name`)
      }}</span>
    </div>
    <template v-if="watchLines.length">
      <p class="eyebrow spaced">{{ $t('tabs.tonight') }}</p>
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
