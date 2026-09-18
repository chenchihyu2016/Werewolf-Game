<script setup lang="ts">
defineProps<{ line: string; hint?: string }>()
</script>

<template>
  <div class="script">
    <p class="line">{{ line }}</p>
    <p v-if="hint" class="hint">{{ hint }}</p>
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
  font-size: 23px;
  line-height: 1.55;
  text-wrap: balance;
}

.hint {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 13.5px;
}
</style>
