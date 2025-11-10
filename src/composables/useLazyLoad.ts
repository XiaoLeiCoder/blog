// 图片懒加载 Composable
import { ref, onMounted, onUnmounted, type Ref } from 'vue';

export interface LazyLoadOptions {
  /** 提前加载的距离（像素） */
  rootMargin?: string;
  /** 可见度阈值 */
  threshold?: number;
  /** 加载占位图 */
  placeholder?: string;
  /** 错误占位图 */
  errorImage?: string;
}

/**
 * 图片懒加载 Composable
 * 用于在组件中实现图片懒加载功能
 * 
 * @param target 目标元素引用
 * @param imageSrc 图片源地址
 * @param options 配置选项
 * @returns 当前显示的图片地址和加载状态
 */
export function useLazyLoad(
  target: Ref<HTMLElement | null>,
  imageSrc: Ref<string> | string,
  options: LazyLoadOptions = {}
) {
  const {
    rootMargin = '100px',
    threshold = 0.01,
    placeholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle"%3ELoading...%3C/text%3E%3C/svg%3E',
    errorImage = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f5f5f5" width="400" height="300"/%3E%3Ctext fill="%23ccc" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle"%3EImage Error%3C/text%3E%3C/svg%3E',
  } = options;

  const currentSrc = ref(placeholder);
  const isLoading = ref(true);
  const hasError = ref(false);
  let observer: IntersectionObserver | null = null;

  const loadImage = (src: string) => {
    isLoading.value = true;
    hasError.value = false;

    const img = new Image();
    img.src = src;

    img.onload = () => {
      currentSrc.value = src;
      isLoading.value = false;
    };

    img.onerror = () => {
      currentSrc.value = errorImage;
      isLoading.value = false;
      hasError.value = true;
    };
  };

  const setupObserver = () => {
    if (!target.value) return;

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const src = typeof imageSrc === 'string' ? imageSrc : imageSrc.value;
            loadImage(src);
            observer?.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin,
        threshold,
      }
    );

    observer.observe(target.value);
  };

  onMounted(() => {
    setupObserver();
  });

  onUnmounted(() => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  });

  return {
    currentSrc,
    isLoading,
    hasError,
  };
}
