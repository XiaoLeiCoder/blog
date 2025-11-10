<template>
  <div class="article-skeleton">
    <a-skeleton-image v-if="showImage" class="skeleton-image" />
    <div class="skeleton-content">
      <a-skeleton active :paragraph="{ rows: paragraphRows }" />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  showImage?: boolean;
  paragraphRows?: number;
}

withDefaults(defineProps<Props>(), {
  showImage: true,
  paragraphRows: 3,
});
</script>

<style scoped>
.article-skeleton {
  padding: 20px;
  background: var(--bg-primary, #ffffff);
  border-radius: 8px;
  margin-bottom: 16px;
}

.skeleton-image {
  width: 100%;
  height: 200px;
  margin-bottom: 16px;
  border-radius: 8px;
}

.skeleton-content {
  width: 100%;
}

/* 深色模式 */
[data-theme='dark'] .article-skeleton {
  background: var(--bg-primary, #1a1a1a);
}
</style>
