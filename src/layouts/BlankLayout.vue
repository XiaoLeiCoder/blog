<template>
  <div class="blank-layout" :class="{ 'dark-mode': themeStore.mode === 'dark' }">
    <!-- 顶部装饰条 -->
    <div class="layout-header">
      <div class="header-container">
        <!-- Logo 和网站名称 -->
        <router-link to="/" class="brand-link">
          <span class="brand-logo">📝</span>
          <span class="brand-title">我的博客</span>
        </router-link>

        <!-- 主题切换按钮 -->
        <a-button
          type="text"
          class="theme-btn"
          @click="themeStore.toggleTheme"
          :title="themeStore.mode === 'light' ? '切换到深色模式' : '切换到浅色模式'"
        >
          <template #icon>
            <span v-if="themeStore.mode === 'light'">🌙</span>
            <span v-else>☀️</span>
          </template>
        </a-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <main class="layout-main">
      <div class="content-container">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>

    <!-- 底部信息 -->
    <footer class="layout-footer">
      <p>© {{ currentYear }} 我的博客. All rights reserved.</p>
    </footer>

    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="decoration-circle circle-1"></div>
      <div class="decoration-circle circle-2"></div>
      <div class="decoration-circle circle-3"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useThemeStore } from '@/stores/theme';

// 主题状态
const themeStore = useThemeStore();

// 当前年份
const currentYear = computed(() => new Date().getFullYear());
</script>


<style scoped>
.blank-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary, #ffffff);
  color: var(--text-primary, #333333);
  position: relative;
  overflow: hidden;
  transition: background 0.3s, color 0.3s;
}

.dark-mode {
  background: var(--bg-primary, #1a1a1a);
  color: var(--text-primary, #e0e0e0);
}

/* 顶部装饰条 */
.layout-header {
  padding: 20px 0;
  position: relative;
  z-index: 10;
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: var(--text-primary, #333333);
  font-weight: 600;
  font-size: 20px;
  transition: transform 0.2s;
}

.brand-link:hover {
  transform: scale(1.05);
}

.brand-logo {
  font-size: 32px;
}

.brand-title {
  color: var(--text-primary, #333333);
}

.theme-btn {
  font-size: 24px;
}

/* 主内容区 */
.layout-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  position: relative;
  z-index: 10;
}

.content-container {
  width: 100%;
  max-width: 480px;
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* 底部信息 */
.layout-footer {
  text-align: center;
  padding: 20px 24px;
  color: var(--text-secondary, #666666);
  font-size: 14px;
  position: relative;
  z-index: 10;
}

.layout-footer p {
  margin: 0;
}

/* 背景装饰 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  animation: float 20s infinite ease-in-out;
}

.circle-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  right: -100px;
  animation-delay: 0s;
}

.circle-2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  left: -50px;
  animation-delay: 5s;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  left: 10%;
  animation-delay: 10s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(20px, -20px) scale(1.1);
  }
  50% {
    transform: translate(-20px, 20px) scale(0.9);
  }
  75% {
    transform: translate(20px, 20px) scale(1.05);
  }
}

/* 深色模式下的装饰 */
.dark-mode .decoration-circle {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
}

/* 响应式 */
@media (max-width: 768px) {
  .layout-header {
    padding: 16px 0;
  }

  .header-container {
    padding: 0 16px;
  }

  .brand-link {
    font-size: 18px;
  }

  .brand-logo {
    font-size: 28px;
  }

  .layout-main {
    padding: 30px 16px;
  }

  .content-container {
    max-width: 100%;
  }

  .circle-1 {
    width: 200px;
    height: 200px;
  }

  .circle-2 {
    width: 150px;
    height: 150px;
  }

  .circle-3 {
    width: 100px;
    height: 100px;
  }
}

@media (max-width: 480px) {
  .brand-title {
    display: none;
  }

  .layout-main {
    padding: 20px 12px;
  }

  .layout-footer {
    padding: 16px 12px;
    font-size: 12px;
  }
}
</style>
