<script setup lang="ts">
import type { Msg } from '../game/types'

defineProps<{ line: Msg; hint?: string }>()
defineEmits<{ replay: [] }>()
</script>

<template>
  <div class="script">
    <p class="line">{{ $t(line) }}</p>
    <div class="foot">
      <p v-if="hint" class="hint">{{ hint }}</p>
      <button class="replay" @click="$emit('replay')">{{ $t('common.replay') }}</button>
    </div>
  </div>
</template>

<style scoped>
.script {
  margin-bottom: 16px;
  padding: 22px 20px;
  border: 1px solid var(--line-soft);
  border-left: 3px solid var(--gold-dim);
  border-radius: var(--radius);
  background: linear-gradient(180deg, var(--surface) 0%, rgba(16, 20, 36, 0) 140%);
}

.line {
  margin: 0;
  font-family: var(--serif);
  font-size: 30px;
  line-height: 1.5;
  letter-spacing: 0.01em;
  text-wrap: balance;
}

@media (min-width: 420px) {
  .line {
    font-size: 34px;
  }
}

.foot {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-top: 10px;
}

.hint {
  flex: 1;
  margin: 0;
  color: var(--muted);
  font-size: 13.5px;
}

.replay {
  flex: 0 0 auto;
  padding: 5px 11px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 12.5px;
}
</style>
