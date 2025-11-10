// 异步组件加载工具
import { defineAsyncComponent, type Component } from 'vue';
import Loading from '@/components/common/Loading.vue';

export interface AsyncComponentOptions {
  /** 加载组件 */
  loader: () => Promise<Component>;
  /** 加载延迟（毫秒），默认 200ms */
  delay?: number;
  /** 超时时间（毫秒），默认 30s */
  timeout?: number;
  /** 是否显示加载组件 */
  showLoading?: boolean;
}

/**
 * 创建异步组件
 * 提供统一的加载状态和错误处理
 * 
 * @param options 异步组件配置
 * @returns 异步组件
 */
export function createAsyncComponent(options: AsyncComponentOptions) {
  const {
    loader,
    delay = 200,
    timeout = 30000,
    showLoading = true,
  } = options;

  return defineAsyncComponent({
    loader,
    loadingComponent: showLoading ? Loading : undefined,
    // 错误组件（可选）
    errorComponent: {
      template: `
        <div class="flex items-center justify-center min-h-[200px] text-gray-500">
          <div class="text-center">
            <p class="text-lg mb-2">组件加载失败</p>
            <p class="text-sm">请刷新页面重试</p>
          </div>
        </div>
      `,
    },
    delay,
    timeout,
    suspensible: false,
    onError(error, retry, fail, attempts) {
      // 最多重试 3 次
      if (attempts <= 3) {
        console.warn(`组件加载失败，正在重试 (${attempts}/3)...`);
        retry();
      } else {
        console.error('组件加载失败:', error);
        fail();
      }
    },
  });
}

/**
 * 预加载组件
 * 用于预加载可能需要的组件，提升用户体验
 * 
 * @param loader 组件加载函数
 */
export function preloadComponent(loader: () => Promise<Component>) {
  // 使用 requestIdleCallback 在浏览器空闲时预加载
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      loader().catch((error) => {
        console.warn('组件预加载失败:', error);
      });
    });
  } else {
    // 降级方案：使用 setTimeout
    setTimeout(() => {
      loader().catch((error) => {
        console.warn('组件预加载失败:', error);
      });
    }, 1000);
  }
}

/**
 * 批量预加载组件
 * 
 * @param loaders 组件加载函数数组
 */
export function preloadComponents(loaders: Array<() => Promise<Component>>) {
  loaders.forEach((loader) => {
    preloadComponent(loader);
  });
}
