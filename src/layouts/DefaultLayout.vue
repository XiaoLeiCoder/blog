<template>
  <div class="default-layout" :class="{ 'dark-mode': themeStore.mode === 'dark' }">
    <!-- 顶部导航 -->
    <Header :fixed="true" />

    <!-- 主内容区 -->
    <main class="layout-main">
      <div class="layout-container">
        <!-- 内容区域 -->
        <div class="layout-content">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>

        <!-- 侧边栏 -->
        <div class="layout-sidebar">
          <Sidebar position="right" :show-ads="true" />
        </div>
      </div>
    </main>

    <!-- 底部信息 -->
    <Footer 
      site-name="我的博客" 
      icp="" 
      icp-link="https://beian.miit.gov.cn/"
    />
  </div>
</template>

<script setup lang="ts">
import { useThemeStore } from '@/stores/theme';
import Header from '@/components/common/Header.vue';
import Footer from '@/components/common/Footer.vue';
import Sidebar from '@/components/common/Sidebar.vue';

// 主题状态
const themeStore = useThemeStore();
</script>


<style scoped>
.default-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary, #ffffff);
  color: var(--text-primary, #333333);
  transition: background 0.3s, color 0.3s;
}

.dark-mode {
  background: var(--bg-primary, #1a1a1a);
  color: var(--text-primary, #e0e0e0);
}

/* 主内容区 */
.layout-main {
  flex: 1;
  padding: 24px 0;
}

.layout-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 24px;
  align-items: start;
}

.layout-content {
  min-width: 0; /* 防止内容溢出 */
}

.layout-sidebar {
  position: sticky;
  top: 88px; /* Header 高度 64px + 间距 24px */
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 响应式布局 */
/* 平板设备 (768px - 1024px) */
@media (max-width: 1024px) {
  .layout-container {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .layout-sidebar {
    display: none;
  }
}

/* 移动设备 (< 768px) */
@media (max-width: 768px) {
  .layout-main {
    padding: 16px 0;
  }

  .layout-container {
    padding: 0 16px;
  }
}

/* 小屏手机 (< 480px) */
@media (max-width: 480px) {
  .layout-main {
    padding: 12px 0;
  }

  .layout-container {
    padding: 0 12px;
  }
}
</style>
