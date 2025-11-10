// 全局指令导出
import type { App } from 'vue';
import { lazyLoad } from './lazyLoad';

/**
 * 注册所有全局指令
 * @param app Vue 应用实例
 */
export function setupDirectives(app: App) {
  app.directive('lazy', lazyLoad);
}

export { lazyLoad };
