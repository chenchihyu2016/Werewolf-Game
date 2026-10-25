<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="app-shell">
    <header class="head">
      <RouterLink class="back" to="/">← 回首頁</RouterLink>
      <h1>感謝誌</h1>
    </header>
  </main>
</template>

<style scoped>
.head {
  padding: 18px 0 6px;
}

.back {
  display: inline-block;
  margin-bottom: 14px;
  color: var(--muted);
  font-size: 15px;
  text-decoration: none;
}

.head h1 {
  font-size: 32px;
}
</style>
