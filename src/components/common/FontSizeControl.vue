<template>
  <div class="font-size-control">
    <button 
      @click="decreaseFontSize" 
      :disabled="isSmall"
      class="font-button"
      title="减小字体"
    >
      A-
    </button>
    <span class="font-size-label">{{ fontSize }}</span>
    <button 
      @click="increaseFontSize" 
      :disabled="isLarge"
      class="font-button"
      title="增大字体"
    >
      A+
    </button>
  </div>
</template>

<script setup lang="ts">
import { useFontSize } from '@/composables/useFontSize';

const { 
  fontSize, 
  isSmall, 
  isLarge, 
  increaseFontSize, 
  decreaseFontSize 
} = useFontSize();
</script>

<style scoped>
.font-size-control {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem;
  border-radius: 0.5rem;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
}

.font-button {
  width: 2rem;
  height: 2rem;
  border-radius: 0.25rem;
  border: none;
  background-color: transparent;
  color: var(--text-primary);
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.font-button:hover:not(:disabled) {
  background-color: var(--primary-color);
  color: white;
}

.font-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.font-size-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  min-width: 3rem;
  text-align: center;
  text-transform: uppercase;
}
</style>
