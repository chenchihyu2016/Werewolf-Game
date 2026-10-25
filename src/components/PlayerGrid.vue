<script setup lang="ts">
import type { Player } from '../game/types'

type GridPlayer = Pick<Player, 'id' | 'seat' | 'name' | 'alive'>

const props = defineProps<{
  players: GridPlayer[]
  selected?: number | null
  selectedIds?: number[]
  disabledIds?: number[]
}>()

const isSelected = (id: number) =>
  props.selected === id || (props.selectedIds?.includes(id) ?? false)

defineEmits<{ pick: [id: number] }>()
</script>

<template>
  <div class="grid">
    <button
      v-for="p in players"
      :key="p.id"
      class="pbtn"
      :class="{ sel: isSelected(p.id), dead: !p.alive }"
      :disabled="disabledIds?.includes(p.id)"
      @click="$emit('pick', p.id)"
    >
      <span class="seat">{{ p.seat }}</span>
      {{ p.name }}
    </button>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 8px;
}

.pbtn {
  overflow: hidden;
  padding: 12px 8px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface-2);
  font-size: 14.5px;
  line-height: 1.3;
  text-align: center;
  text-overflow: ellipsis;
}

.seat {
  display: block;
  color: var(--faint);
  font-family: var(--mono);
  font-size: 11px;
}

.pbtn.sel {
  border-color: var(--gold);
  background: var(--gold);
  color: #1a1405;
  font-weight: 700;
}

.pbtn.sel .seat {
  color: #5a4614;
}

.pbtn.dead {
  opacity: 0.32;
  text-decoration: line-through;
}

.pbtn:disabled {
  opacity: 0.3;
  text-decoration: line-through;
  cursor: not-allowed;
}
</style>
