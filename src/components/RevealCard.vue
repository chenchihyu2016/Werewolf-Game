<script setup lang="ts">
defineProps<{ prompt: string; hint?: string }>()
const revealed = defineModel<boolean>('revealed', { default: false })
</script>

<template>
  <div
    class="card"
    :class="{ revealed }"
    role="button"
    tabindex="0"
    :aria-pressed="revealed"
    @click="revealed = !revealed"
    @keydown.enter.space.prevent="revealed = !revealed"
  >
    <div class="face" :class="{ hidden: !revealed }" :aria-hidden="!revealed">
      <slot />
    </div>
    <div class="face" :class="{ hidden: revealed }" :aria-hidden="revealed">
      <p class="prompt">{{ prompt }}</p>
      <p v-if="hint" class="tiny hint">{{ hint }}</p>
    </div>
  </div>
</template>

<style scoped>
.card {
  display: grid;
  width: 100%;
  margin-top: 20px;
  padding: 40px 20px;
  border: 1px dashed var(--line);
  border-radius: 18px;
  background: var(--surface);
  text-align: center;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}

.card.revealed {
  border-style: solid;
  border-color: var(--gold-dim);
  background: var(--surface-2);
}

.face {
  display: flex;
  flex-direction: column;
  justify-content: center;
  grid-area: 1 / 1;
}

.face.hidden {
  visibility: hidden;
}

.prompt {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
}

.hint {
  margin: 8px 0 0;
}
</style>
