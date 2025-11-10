// 路由类型定义
import 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题 */
    title?: string;
    /** 是否需要登录 */
    requiresAuth?: boolean;
    /** 是否需要管理员权限 */
    requiresAdmin?: boolean;
  }
}
