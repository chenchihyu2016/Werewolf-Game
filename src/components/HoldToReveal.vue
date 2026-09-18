<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ prompt: string; hint?: string }>()
const revealed = ref(false)
</script>

<template>
  <div
    class="hold"
    :class="{ revealed }"
    @pointerdown.prevent="revealed = true"
    @pointerup="revealed = false"
    @pointercancel="revealed = false"
    @pointerleave="revealed = false"
  >
    <template v-if="revealed">
      <slot />
    </template>
    <template v-else>
      <p class="prompt">{{ prompt }}</p>
      <p v-if="hint" class="tiny">{{ hint }}</p>
    </template>
  </div>
</template>

<style scoped>
.hold {
  margin-top: 20px;
  padding: 40px 20px;
  border: 1px dashed var(--line);
  border-radius: 18px;
  background: var(--surface);
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}

.hold.revealed {
  border-style: solid;
  border-color: var(--gold-dim);
  background: var(--surface-2);
}

.prompt {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
}

.tiny {
  margin: 8px 0 0;
}
</style>
