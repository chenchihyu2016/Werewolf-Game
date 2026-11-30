<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { ROLES } from '../../game/roles'
import BottomBar from '../../components/BottomBar.vue'
import RevealCard from '../../components/RevealCard.vue'

const game = useGameStore()
const seen = ref(false)

const player = computed(() => game.players[game.dealIndex])
const role = computed(() => (player.value ? ROLES[player.value.role] : null))
const roleColor = computed(() => {
  if (!role.value) return 'var(--text)'
  if (role.value.team === 'wolf') return 'var(--blood)'
  return role.value.god ? 'var(--violet)' : 'var(--sage)'
})

const revealed = ref(false)
watch(revealed, (on) => {
  if (on) seen.value = true
})
watch(
  () => game.dealIndex,
  () => {
    seen.value = false
    revealed.value = false
  },
)
</script>

<template>
  <div v-if="player" class="wrap">
    <p class="eyebrow">{{ $t('deal.handTo', { n: player.seat }) }}</p>
    <h2 class="who">{{ player.name }}</h2>
    <p class="muted">{{ $t('deal.privacy') }}</p>

    <RevealCard v-model:revealed="revealed" :prompt="$t('deal.reveal')" :hint="$t('deal.hide')">
      <template v-if="role">
        <p class="rolebig" :style="{ color: roleColor }">{{ $t(`roles.${role.key}.name`) }}</p>
        <p class="muted summary">{{ $t(`roles.${role.key}.summary`) }}</p>
      </template>
    </RevealCard>

    <p class="tiny footnote">{{ $t('deal.footnote') }}</p>
  </div>

  <BottomBar>
    <button class="btn primary" :disabled="!seen" @click="game.dealNext()">
      {{ seen ? $t('deal.done') : $t('deal.tapFirst') }}
    </button>
  </BottomBar>
</template>

<style scoped>
.wrap {
  padding: 14px 0;
  text-align: center;
}

.who {
  margin: 12px 0 4px;
  font-size: 28px;
}

.rolebig {
  margin: 0;
  font-family: var(--serif);
  font-size: 40px;
  letter-spacing: 0.08em;
}

.summary {
  margin: 14px 0 0;
  font-size: 13.5px;
}

.footnote {
  margin-top: 18px;
}
</style>
