<script setup lang="ts">
defineProps<{ title: string; desc: string; modelValue: boolean }>()
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

<template>
  <div class="row">
    <div class="txt">
      <b>{{ title }}</b>
      <p class="tiny">{{ desc }}</p>
    </div>
    <button
      class="switch"
      :class="{ on: modelValue }"
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :aria-label="title"
      @click="$emit('update:modelValue', !modelValue)"
    />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--line-soft);
}

.row:last-child {
  border-bottom: 0;
}

.txt {
  flex: 1;
}

.txt b {
  font-size: 15px;
  font-weight: 500;
}

.txt .tiny {
  margin: 2px 0 0;
}

.switch {
  position: relative;
  flex: 0 0 auto;
  width: 46px;
  height: 27px;
  margin-top: 2px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface-2);
}

.switch::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: var(--faint);
  transition:
    left 0.16s,
    background 0.16s;
}

.switch.on {
  border-color: var(--gold-dim);
  background: var(--gold-dim);
}

.switch.on::after {
  left: 22px;
  background: var(--gold);
}
</style>
