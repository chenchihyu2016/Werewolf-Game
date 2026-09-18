<template>
  <div class="bar">
    <div class="inner"><slot /></div>
  </div>
</template>

<style scoped>
.bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  padding: 20px 18px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(rgba(10, 12, 22, 0), var(--ground) 34%);
}

.inner {
  display: flex;
  gap: 10px;
  max-width: 600px;
  margin: 0 auto;
}

.inner :deep(.btn) {
  flex: 1;
}

.inner :deep(.btn.back) {
  flex: 0 0 96px;
}
</style>
