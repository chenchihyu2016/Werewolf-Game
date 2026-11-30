<script setup lang="ts">
import { useGameStore } from '../stores/game'
import { ROLES } from '../game/roles'
import RevealCard from './RevealCard.vue'

const game = useGameStore()
defineEmits<{ close: [] }>()

const teamColor = (role: keyof typeof ROLES) => {
  const def = ROLES[role]
  if (def.team === 'wolf') return 'var(--blood)'
  return def.god ? 'var(--violet)' : 'var(--sage)'
}
</script>

<template>
  <div class="scrim" @click.self="$emit('close')">
    <div class="sheet">
      <h2>{{ $t('roster.title') }}</h2>
      <div class="chips">
        <span v-for="p in game.players" :key="p.id" class="chip" :class="{ dead: !p.alive }">
          {{ p.seat }}. {{ p.name }}
        </span>
      </div>

      <p class="tiny reveal-note">{{ $t('roster.note') }}</p>
      <RevealCard :prompt="$t('roster.reveal')">
        <div class="chips">
          <span v-for="p in game.players" :key="p.id" class="chip" :class="{ dead: !p.alive }">
            {{ p.seat }}. {{ p.name }}
            <b :style="{ color: teamColor(p.role) }">{{ $t(`roles.${p.role}.name`) }}</b>
          </span>
        </div>
      </RevealCard>

      <button class="btn" @click="$emit('close')">{{ $t('common.close') }}</button>
    </div>
  </div>
</template>

<style scoped>
.scrim {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(5, 6, 12, 0.78);
}

.sheet {
  width: 100%;
  max-width: 600px;
  max-height: 86vh;
  overflow-y: auto;
  padding: 22px 18px;
  padding-bottom: calc(22px + env(safe-area-inset-bottom, 0px));
  border: 1px solid var(--line);
  border-bottom: 0;
  border-radius: 18px 18px 0 0;
  background: var(--surface);
}

.sheet h2 {
  margin-bottom: 14px;
  font-size: 21px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  padding: 5px 10px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 12.5px;
}

.chip.dead {
  opacity: 0.4;
  text-decoration: line-through;
}

.chip b {
  margin-left: 4px;
  font-size: 11px;
}

.reveal-note {
  margin: 16px 0 0;
}

.sheet .btn {
  margin-top: 18px;
}
</style>
