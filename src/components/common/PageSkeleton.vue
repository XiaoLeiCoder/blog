<template>
  <div class="page-skeleton">
    <div class="skeleton-header">
      <a-skeleton-input active :size="'large'" style="width: 300px" />
    </div>
    <div class="skeleton-body">
      <div class="skeleton-main">
        <ArticleSkeleton v-for="i in articleCount" :key="i" />
      </div>
      <div v-if="showSidebar" class="skeleton-sidebar">
        <CardSkeleton v-for="i in sidebarCount" :key="i" :rows="3" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ArticleSkeleton from './ArticleSkeleton.vue';
import CardSkeleton from './CardSkeleton.vue';

interface Props {
  articleCount?: number;
  sidebarCount?: number;
  showSidebar?: boolean;
}

withDefaults(defineProps<Props>(), {
  articleCount: 3,
  sidebarCount: 2,
  showSidebar: true,
});
</script>

<style scoped>
.page-skeleton {
  width: 100%;
  padding: 20px;
}

.skeleton-header {
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.skeleton-body {
  display: flex;
  gap: 24px;
}

.skeleton-main {
  flex: 1;
  min-width: 0;
}

.skeleton-sidebar {
  width: 300px;
  flex-shrink: 0;
}

@media (max-width: 1024px) {
  .skeleton-sidebar {
    display: none;
  }
}

@media (max-width: 768px) {
  .page-skeleton {
    padding: 12px;
  }

  .skeleton-body {
    gap: 16px;
  }
}

/* 深色模式 */
[data-theme='dark'] .skeleton-header {
  border-bottom-color: var(--border-color, #404040);
}
</style>
