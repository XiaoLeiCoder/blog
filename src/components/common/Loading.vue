<template>
  <div 
    class="loading-container"
    :class="{ 
      'loading-fullscreen': fullscreen,
      'loading-overlay': overlay
    }"
  >
    <div class="loading-content">
      <a-spin :size="size" :tip="tip">
        <template v-if="customIcon" #indicator>
          <div class="custom-spinner">
            <span class="spinner-icon">{{ customIcon }}</span>
          </div>
        </template>
      </a-spin>
    </div>
  </div>
</template>

<script setup lang="ts">
// Props
interface Props {
  fullscreen?: boolean;
  overlay?: boolean;
  size?: 'small' | 'default' | 'large';
  tip?: string;
  customIcon?: string;
}

withDefaults(defineProps<Props>(), {
  fullscreen: false,
  overlay: false,
  size: 'default',
  tip: '加载中...',
  customIcon: '',
});
</script>

<style scoped>
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.loading-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: var(--bg-primary, #ffffff);
  padding: 0;
}

.loading-overlay {
  background: rgba(255, 255, 255, 0.9);
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.custom-spinner {
  font-size: 32px;
  animation: spin 1s linear infinite;
}

.spinner-icon {
  display: inline-block;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 深色模式 */
[data-theme='dark'] .loading-fullscreen {
  background: var(--bg-primary, #1a1a1a);
}

[data-theme='dark'] .loading-overlay {
  background: rgba(26, 26, 26, 0.9);
}
</style>
