<template>
  <div class="card-skeleton">
    <a-card :bordered="false">
      <a-skeleton-image v-if="showImage" class="skeleton-image" />
      <a-skeleton active :paragraph="{ rows }" :title="showTitle" />
    </a-card>
  </div>
</template>

<script setup lang="ts">
interface Props {
  showImage?: boolean;
  showTitle?: boolean;
  rows?: number;
}

withDefaults(defineProps<Props>(), {
  showImage: true,
  showTitle: true,
  rows: 2,
});
</script>

<style scoped>
.card-skeleton {
  margin-bottom: 16px;
}

.skeleton-image {
  width: 100%;
  height: 180px;
  margin-bottom: 16px;
  border-radius: 8px;
}

:deep(.ant-card) {
  background: var(--bg-primary, #ffffff);
}

/* 深色模式 */
[data-theme='dark'] :deep(.ant-card) {
  background: var(--bg-primary, #1a1a1a);
}
</style>
