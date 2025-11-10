<template>
  <a-layout class="admin-layout" :class="{ 'dark-mode': themeStore.mode === 'dark', 'collapsed': collapsed }">
    <!-- 侧边导航 -->
    <a-layout-sider
      v-model:collapsed="collapsed"
      :trigger="null"
      collapsible
      :width="240"
      class="admin-sider"
    >
      <!-- Logo 区域 -->
      <div class="admin-logo">
        <router-link to="/" class="logo-link">
          <span class="logo-icon">📝</span>
          <span v-if="!collapsed" class="logo-text">博客管理</span>
        </router-link>
      </div>

      <!-- 导航菜单 -->
      <a-menu
        v-model:selectedKeys="selectedKeys"
        v-model:openKeys="openKeys"
        mode="inline"
        theme="dark"
        :inline-collapsed="collapsed"
        class="admin-menu"
      >
        <a-menu-item key="dashboard" @click="navigateTo('/admin')">
          <template #icon>
            <span>📊</span>
          </template>
          <span>仪表盘</span>
        </a-menu-item>

        <a-sub-menu key="content">
          <template #icon>
            <span>📄</span>
          </template>
          <template #title>内容管理</template>
          <a-menu-item key="articles" @click="navigateTo('/admin/articles')">
            文章管理
          </a-menu-item>
          <a-menu-item key="categories" @click="navigateTo('/admin/categories')">
            分类管理
          </a-menu-item>
          <a-menu-item key="tags" @click="navigateTo('/admin/tags')">
            标签管理
          </a-menu-item>
        </a-sub-menu>

        <a-menu-item key="comments" @click="navigateTo('/admin/comments')">
          <template #icon>
            <span>💬</span>
          </template>
          <span>评论管理</span>
        </a-menu-item>

        <a-sub-menu key="modules">
          <template #icon>
            <span>📦</span>
          </template>
          <template #title>扩展模块</template>
          <a-menu-item key="resources" @click="navigateTo('/admin/resources')">
            资源管理
          </a-menu-item>
          <a-menu-item key="projects" @click="navigateTo('/admin/projects')">
            项目管理
          </a-menu-item>
        </a-sub-menu>

        <a-menu-item key="settings" @click="navigateTo('/admin/settings')">
          <template #icon>
            <span>⚙️</span>
          </template>
          <span>系统设置</span>
        </a-menu-item>

        <a-menu-divider />

        <a-menu-item key="back-home" @click="navigateTo('/')">
          <template #icon>
            <span>🏠</span>
          </template>
          <span>返回首页</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>

    <!-- 主内容区 -->
    <a-layout>
      <!-- 顶部栏 -->
      <a-layout-header class="admin-header">
        <div class="header-left">
          <!-- 折叠按钮 -->
          <a-button
            type="text"
            class="trigger-btn"
            @click="collapsed = !collapsed"
          >
            <template #icon>
              <span v-if="collapsed">☰</span>
              <span v-else>✕</span>
            </template>
          </a-button>

          <!-- 面包屑导航 -->
          <a-breadcrumb class="breadcrumb">
            <a-breadcrumb-item>
              <router-link to="/admin">管理后台</router-link>
            </a-breadcrumb-item>
            <a-breadcrumb-item v-if="currentBreadcrumb">
              {{ currentBreadcrumb }}
            </a-breadcrumb-item>
          </a-breadcrumb>
        </div>

        <div class="header-right">
          <!-- 主题切换 -->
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

          <!-- 用户信息 -->
          <a-dropdown>
            <a-button type="text" class="user-btn">
              <a-avatar :size="32" :src="userStore.currentUser?.avatar">
                {{ userStore.currentUser?.nickname?.[0] || 'A' }}
              </a-avatar>
              <span class="user-name">{{ userStore.currentUser?.nickname }}</span>
            </a-button>
            <template #overlay>
              <a-menu>
                <a-menu-item @click="navigateTo('/')">
                  <span>返回首页</span>
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item @click="handleLogout">
                  <span>退出登录</span>
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>

      <!-- 内容区 -->
      <a-layout-content class="admin-content">
        <div class="content-wrapper">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </a-layout-content>

      <!-- 底部 -->
      <a-layout-footer class="admin-footer">
        <p>© {{ currentYear }} 博客管理系统. All rights reserved.</p>
      </a-layout-footer>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { useUserStore } from '@/stores/user';
import { useThemeStore } from '@/stores/theme';

// Stores
const userStore = useUserStore();
const themeStore = useThemeStore();
const router = useRouter();
const route = useRoute();

// 侧边栏折叠状态
const collapsed = ref(false);

// 当前选中的菜单项
const selectedKeys = ref<string[]>([]);

// 当前展开的子菜单
const openKeys = ref<string[]>(['content']);

// 当前年份
const currentYear = computed(() => new Date().getFullYear());

// 面包屑导航文本
const currentBreadcrumb = computed(() => {
  const path = route.path;
  const breadcrumbMap: Record<string, string> = {
    '/admin': '仪表盘',
    '/admin/articles': '文章管理',
    '/admin/articles/new': '新建文章',
    '/admin/categories': '分类管理',
    '/admin/tags': '标签管理',
    '/admin/comments': '评论管理',
    '/admin/settings': '系统设置',
  };
  
  // 处理编辑页面
  if (path.includes('/admin/articles/') && path.includes('/edit')) {
    return '编辑文章';
  }
  
  return breadcrumbMap[path] || '';
});

// 根据路由更新选中的菜单项
watch(
  () => route.path,
  (path) => {
    if (path === '/admin') {
      selectedKeys.value = ['dashboard'];
    } else if (path.includes('/admin/articles')) {
      selectedKeys.value = ['articles'];
      openKeys.value = ['content'];
    } else if (path.includes('/admin/categories')) {
      selectedKeys.value = ['categories'];
      openKeys.value = ['content'];
    } else if (path.includes('/admin/tags')) {
      selectedKeys.value = ['tags'];
      openKeys.value = ['content'];
    } else if (path.includes('/admin/comments')) {
      selectedKeys.value = ['comments'];
    } else if (path.includes('/admin/settings')) {
      selectedKeys.value = ['settings'];
    }
  },
  { immediate: true }
);

// 导航到指定路由
const navigateTo = (path: string) => {
  router.push(path);
};

// 退出登录
const handleLogout = async () => {
  try {
    await userStore.logout();
    message.success('退出登录成功');
    router.push('/auth/login');
  } catch (error) {
    message.error('退出登录失败');
  }
};
</script>


<style scoped>
.admin-layout {
  min-height: 100vh;
}

.dark-mode {
  background: var(--bg-primary, #1a1a1a);
}

/* 侧边栏 */
.admin-sider {
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
  overflow: auto;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
}

.admin-sider :deep(.ant-layout-sider-children) {
  display: flex;
  flex-direction: column;
}

/* Logo 区域 */
.admin-logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: white;
  font-size: 18px;
  font-weight: 600;
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  white-space: nowrap;
}

/* 菜单 */
.admin-menu {
  flex: 1;
  border-right: none;
}

.admin-menu :deep(.ant-menu-item),
.admin-menu :deep(.ant-menu-submenu-title) {
  display: flex;
  align-items: center;
  gap: 8px;
}

.admin-menu :deep(.ant-menu-item .anticon),
.admin-menu :deep(.ant-menu-submenu-title .anticon) {
  font-size: 18px;
}

/* 顶部栏 */
.admin-header {
  background: var(--bg-primary, #ffffff);
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.trigger-btn {
  font-size: 20px;
  padding: 0 12px;
}

.breadcrumb {
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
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
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 内容区 */
.admin-content {
  margin: 24px;
  min-height: calc(100vh - 64px - 48px - 48px); /* 减去 header、footer 和 margin */
}

.content-wrapper {
  background: var(--bg-primary, #ffffff);
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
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

/* 底部 */
.admin-footer {
  text-align: center;
  background: var(--bg-primary, #ffffff);
  color: var(--text-secondary, #666666);
  font-size: 14px;
  padding: 12px 24px;
}

.admin-footer p {
  margin: 0;
}

/* 响应式 - 侧边栏宽度调整 */
.admin-layout > .ant-layout {
  margin-left: 240px;
  transition: margin-left 0.2s;
}

.admin-layout.collapsed > .ant-layout {
  margin-left: 80px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .admin-sider {
    z-index: 999;
    transform: translateX(-100%);
    transition: transform 0.3s;
  }

  .admin-sider.show {
    transform: translateX(0);
  }

  .admin-layout > .ant-layout {
    margin-left: 0 !important;
  }

  .admin-header {
    padding: 0 16px;
  }

  .breadcrumb {
    display: none;
  }

  .user-name {
    display: none;
  }

  .admin-content {
    margin: 16px;
  }

  .content-wrapper {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .admin-content {
    margin: 12px;
  }

  .content-wrapper {
    padding: 12px;
  }
}
</style>
