<template>
  <div class="list-skeleton">
    <div v-for="i in count" :key="i" class="skeleton-item">
      <a-skeleton active :paragraph="{ rows: 2 }" />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  count?: number;
}

withDefaults(defineProps<Props>(), {
  count: 5,
});
</script>

<style scoped>
.list-skeleton {
  width: 100%;
}

.skeleton-item {
  padding: 16px;
  background: var(--bg-primary, #ffffff);
  border-radius: 8px;
  margin-bottom: 12px;
}

/* 深色模式 */
[data-theme='dark'] .skeleton-item {
  background: var(--bg-primary, #1a1a1a);
}
</style>
