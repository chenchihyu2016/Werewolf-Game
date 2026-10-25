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
    <p class="eyebrow">請把裝置交給第 {{ player.seat }} 位</p>
    <h2 class="who">{{ player.name }}</h2>
    <p class="muted">確認旁邊的人看不到螢幕，再點一下下方卡片。</p>

    <RevealCard v-model:revealed="revealed" prompt="點一下顯示身分" hint="再點一下即隱藏">
      <template v-if="role">
        <p class="rolebig" :style="{ color: roleColor }">{{ role.name }}</p>
        <p class="muted summary">{{ role.summary }}</p>
      </template>
    </RevealCard>

    <p class="tiny footnote">看完後按「蓋牌」，再把裝置傳給下一位。全部發完後，裝置交回法官。</p>
  </div>

  <BottomBar>
    <button class="btn primary" :disabled="!seen" @click="game.dealNext()">
      {{ seen ? '我看完了・蓋牌' : '請先點卡片查看身分' }}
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
