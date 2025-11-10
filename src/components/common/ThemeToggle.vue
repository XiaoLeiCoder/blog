<template>
  <div class="theme-toggle">
    <button 
      @click="toggleTheme" 
      class="theme-button"
      :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
    >
      <span v-if="isDark">🌞</span>
      <span v-else>🌙</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useTheme } from '@/composables/useTheme';

const { isDark, toggleTheme } = useTheme();
</script>

<style scoped>
.theme-toggle {
  display: inline-block;
}

.theme-button {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background-color: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  transition: all 0.2s ease;
}

.theme-button:hover {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  transform: scale(1.1);
}

.theme-button:active {
  transform: scale(0.95);
}
</style>
