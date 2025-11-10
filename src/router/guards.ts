// 路由守卫
import type { Router } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { message } from 'ant-design-vue';
import { startLoading, stopLoading } from '@/utils/loadingBar';

/**
 * 设置路由守卫
 */
export function setupRouterGuards(router: Router): void {
  // 全局前置守卫
  router.beforeEach((to, _from, next) => {
    // 开始加载进度条
    startLoading();

    const userStore = useUserStore();

    // 设置页面标题
    if (to.meta.title) {
      document.title = `${to.meta.title} - 博客系统`;
    } else {
      document.title = '博客系统';
    }

    // 检查是否需要认证
    if (to.meta.requiresAuth) {
      if (!userStore.isAuthenticated) {
        message.warning('请先登录');
        next({
          name: 'Login',
          query: { redirect: to.fullPath },
        });
        return;
      }
    }

    // 检查是否需要管理员权限
    if (to.meta.requiresAdmin) {
      if (!userStore.isAdmin) {
        message.error('权限不足，需要管理员权限');
        next({ name: 'Home' });
        return;
      }
    }

    // 如果已登录，访问登录或注册页面，重定向到首页
    if ((to.name === 'Login' || to.name === 'Register') && userStore.isAuthenticated) {
      next({ name: 'Home' });
      return;
    }

    next();
  });

  // 全局后置钩子
  router.afterEach(() => {
    // 停止加载进度条
    stopLoading();

    // 页面切换后滚动到顶部
    window.scrollTo(0, 0);
  });

  // 路由错误处理
  router.onError((error) => {
    console.error('[Router Error]', error);
    stopLoading();
    message.error('页面加载失败，请刷新重试');
  });
}
