<template>
  <header 
    class="header"
    :class="{ 
      'header-transparent': transparent, 
      'header-fixed': fixed,
      'header-dark': themeStore.mode === 'dark'
    }"
  >
    <div class="header-container">
      <!-- Logo 和标题 -->
      <div class="header-brand">
        <router-link to="/" class="brand-link">
          <span class="brand-logo">📝</span>
          <span class="brand-title">我的博客</span>
        </router-link>
      </div>

      <!-- 桌面导航菜单 -->
      <nav class="header-nav desktop-nav">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path"
          class="nav-item"
          active-class="nav-item-active"
        >
          {{ item.label }}
        </router-link>
      </nav>

      <!-- 搜索框 -->
      <div class="header-search">
        <a-input-search
          v-model:value="searchKeyword"
          placeholder="搜索文章..."
          style="width: 200px"
          @search="handleSearch"
        />
      </div>

      <!-- 右侧操作区 -->
      <div class="header-actions">
        <!-- 主题切换按钮 -->
        <a-button 
          type="text" 
          class="action-btn"
          @click="themeStore.toggleTheme"
          :title="themeStore.mode === 'light' ? '切换到深色模式' : '切换到浅色模式'"
        >
          <template #icon>
            <span v-if="themeStore.mode === 'light'">🌙</span>
            <span v-else>☀️</span>
          </template>
        </a-button>

        <!-- 用户登录/注册入口 -->
        <template v-if="!userStore.isAuthenticated">
          <a-button type="link" @click="goToLogin">登录</a-button>
          <a-button type="primary" @click="goToRegister">注册</a-button>
        </template>
        <template v-else>
          <a-dropdown>
            <a-button type="text" class="user-btn">
              <a-avatar :size="32" :src="userStore.currentUser?.avatar">
                {{ userStore.currentUser?.nickname?.[0] || 'U' }}
              </a-avatar>
              <span class="user-name">{{ userStore.currentUser?.nickname }}</span>
            </a-button>
            <template #overlay>
              <a-menu>
                <a-menu-item v-if="userStore.isAdmin" @click="goToAdmin">
                  <span>后台管理</span>
                </a-menu-item>
                <a-menu-item @click="handleLogout">
                  <span>退出登录</span>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>

        <!-- 移动端菜单按钮 -->
        <a-button 
          type="text" 
          class="mobile-menu-btn"
          @click="mobileMenuVisible = !mobileMenuVisible"
        >
          <template #icon>
            <span v-if="!mobileMenuVisible">☰</span>
            <span v-else>✕</span>
          </template>
        </a-button>
      </div>
    </div>

    <!-- 移动端导航菜单 -->
    <transition name="slide-down">
      <nav v-if="mobileMenuVisible" class="mobile-nav">
        <router-link 
          v-for="item in navItems" 
          :key="item.path"
          :to="item.path"
          class="mobile-nav-item"
          active-class="mobile-nav-item-active"
          @click="mobileMenuVisible = false"
        >
          {{ item.label }}
        </router-link>
      </nav>
    </transition>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { useUserStore } from '@/stores/user';
import { useThemeStore } from '@/stores/theme';

// Props
interface Props {
  transparent?: boolean;
  fixed?: boolean;
}

withDefaults(defineProps<Props>(), {
  transparent: false,
  fixed: true,
});

// Stores
const userStore = useUserStore();
const themeStore = useThemeStore();
const router = useRouter();

// 导航菜单项
const navItems = [
  { label: '首页', path: '/' },
  { label: '分类', path: '/categories' },
  { label: '标签', path: '/tags' },
  { label: '资源', path: '/resources' },
  { label: '项目', path: '/projects' },
  { label: '关于', path: '/about' },
  { label: '留言板', path: '/guestbook' },
];

// 搜索关键词
const searchKeyword = ref('');

// 移动端菜单显示状态
const mobileMenuVisible = ref(false);

// 搜索处理
const handleSearch = (value: string) => {
  if (!value.trim()) {
    message.warning('请输入搜索关键词');
    return;
  }
  router.push({
    path: '/search',
    query: { keyword: value.trim() },
  });
  searchKeyword.value = '';
};

// 跳转到登录页
const goToLogin = () => {
  router.push('/auth/login');
};

// 跳转到注册页
const goToRegister = () => {
  router.push('/auth/register');
};

// 跳转到后台管理
const goToAdmin = () => {
  router.push('/admin');
};

// 退出登录
const handleLogout = async () => {
  try {
    await userStore.logout();
    message.success('退出登录成功');
    router.push('/');
  } catch (error) {
    message.error('退出登录失败');
  }
};
</script>

<style scoped>
.header {
  background: var(--bg-primary, #ffffff);
  border-bottom: 1px solid var(--border-color, #e0e0e0);
  transition: all 0.3s ease;
}

.header-fixed {
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-transparent {
  background: transparent;
  border-bottom: none;
}

.header-dark {
  background: var(--bg-primary, #1a1a1a);
  border-bottom-color: var(--border-color, #404040);
}

.header-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  gap: 24px;
}

/* Logo 和品牌 */
.header-brand {
  flex-shrink: 0;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: var(--text-primary, #333333);
  font-weight: 600;
  font-size: 18px;
}

.brand-logo {
  font-size: 24px;
}

.brand-title {
  color: var(--text-primary, #333333);
}

/* 桌面导航 */
.desktop-nav {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.nav-item {
  padding: 8px 16px;
  color: var(--text-secondary, #666666);
  text-decoration: none;
  border-radius: 4px;
  transition: all 0.2s;
}

.nav-item:hover {
  color: var(--primary-color, #1890ff);
  background: rgba(24, 144, 255, 0.1);
}

.nav-item-active {
  color: var(--primary-color, #1890ff);
  font-weight: 500;
}

/* 搜索框 */
.header-search {
  flex-shrink: 0;
}

/* 右侧操作区 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.action-btn {
  font-size: 20px;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-name {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 移动端菜单按钮 */
.mobile-menu-btn {
  display: none;
  font-size: 24px;
}

/* 移动端导航 */
.mobile-nav {
  display: none;
  flex-direction: column;
  padding: 16px;
  background: var(--bg-primary, #ffffff);
  border-top: 1px solid var(--border-color, #e0e0e0);
}

.mobile-nav-item {
  padding: 12px 16px;
  color: var(--text-secondary, #666666);
  text-decoration: none;
  border-radius: 4px;
  transition: all 0.2s;
}

.mobile-nav-item:hover {
  color: var(--primary-color, #1890ff);
  background: rgba(24, 144, 255, 0.1);
}

.mobile-nav-item-active {
  color: var(--primary-color, #1890ff);
  font-weight: 500;
  background: rgba(24, 144, 255, 0.1);
}

/* 动画 */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 响应式 */
@media (max-width: 768px) {
  .header-container {
    padding: 0 16px;
  }

  .desktop-nav {
    display: none;
  }

  .header-search {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
  }

  .mobile-nav {
    display: flex;
  }

  .user-name {
    display: none;
  }
}

@media (max-width: 480px) {
  .brand-title {
    display: none;
  }
}
</style>
