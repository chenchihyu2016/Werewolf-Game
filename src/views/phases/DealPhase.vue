<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGameStore } from '../../stores/game'
import { ROLES } from '../../game/roles'
import BottomBar from '../../components/BottomBar.vue'

const game = useGameStore()
const seen = ref(false)

const player = computed(() => game.players[game.dealIndex])
const role = computed(() => (player.value ? ROLES[player.value.role] : null))
const roleColor = computed(() => {
  if (!role.value) return 'var(--text)'
  if (role.value.team === 'wolf') return 'var(--blood)'
  return role.value.god ? 'var(--violet)' : 'var(--sage)'
})

// 換下一位時必須重新長按，不能讓上一個人的牌留在畫面上
watch(
  () => game.dealIndex,
  () => (seen.value = false),
)

const revealed = ref(false)
function hold(state: boolean) {
  revealed.value = state
  if (state) seen.value = true
}
</script>

<template>
  <div v-if="player" class="wrap">
    <p class="eyebrow">請把裝置交給第 {{ player.seat }} 位</p>
    <h2 class="who">{{ player.name }}</h2>
    <p class="muted">確認旁邊的人看不到螢幕，再長按下方卡片。</p>

    <div
      class="card-hold"
      :class="{ revealed }"
      @pointerdown.prevent="hold(true)"
      @pointerup="hold(false)"
      @pointercancel="hold(false)"
      @pointerleave="hold(false)"
    >
      <template v-if="revealed && role">
        <p class="rolebig" :style="{ color: roleColor }">{{ role.name }}</p>
        <p class="muted summary">{{ role.summary }}</p>
      </template>
      <template v-else>
        <p class="prompt">長按顯示身分</p>
        <p class="tiny">放開手指即隱藏</p>
      </template>
    </div>

    <p class="tiny footnote">看完後按「蓋牌」，再把裝置傳給下一位。全部發完後，裝置交回法官。</p>
  </div>

  <BottomBar>
    <button class="btn primary" :disabled="!seen" @click="game.dealNext()">
      {{ seen ? '我看完了・蓋牌' : '請先長按查看身分' }}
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

.card-hold {
  margin-top: 20px;
  padding: 46px 20px;
  border: 1px dashed var(--line);
  border-radius: 18px;
  background: var(--surface);
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}

.card-hold.revealed {
  border-style: solid;
  border-color: var(--gold-dim);
  background: var(--surface-2);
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

.prompt {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
}

.footnote {
  margin-top: 18px;
}
</style>
