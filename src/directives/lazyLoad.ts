// 图片懒加载指令
import type { Directive, DirectiveBinding } from 'vue';

interface LazyLoadElement extends HTMLImageElement {
  _lazyLoadObserver?: IntersectionObserver;
}

/**
 * 图片懒加载指令
 * 使用 Intersection Observer API 实现高性能的图片懒加载
 * 
 * 使用方式:
 * <img v-lazy="imageUrl" alt="description" />
 * 或
 * <img v-lazy="{ src: imageUrl, loading: loadingUrl, error: errorUrl }" alt="description" />
 */
export const lazyLoad: Directive = {
  mounted(el: LazyLoadElement, binding: DirectiveBinding) {
    // 默认占位图
    const defaultPlaceholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle"%3ELoading...%3C/text%3E%3C/svg%3E';
    const defaultError = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f5f5f5" width="400" height="300"/%3E%3Ctext fill="%23ccc" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle"%3EImage Error%3C/text%3E%3C/svg%3E';

    // 解析绑定值
    let imageSrc: string;
    let loadingImage: string;
    let errorImage: string;

    if (typeof binding.value === 'string') {
      imageSrc = binding.value;
      loadingImage = defaultPlaceholder;
      errorImage = defaultError;
    } else if (typeof binding.value === 'object') {
      imageSrc = binding.value.src || '';
      loadingImage = binding.value.loading || defaultPlaceholder;
      errorImage = binding.value.error || defaultError;
    } else {
      console.warn('v-lazy directive requires a string or object value');
      return;
    }

    // 设置加载占位图
    el.src = loadingImage;

    // 创建 Intersection Observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            
            // 加载真实图片
            const tempImg = new Image();
            tempImg.src = imageSrc;

            tempImg.onload = () => {
              img.src = imageSrc;
              img.classList.add('lazy-loaded');
              // 添加淡入动画
              img.style.opacity = '0';
              img.style.transition = 'opacity 0.3s ease-in-out';
              setTimeout(() => {
                img.style.opacity = '1';
              }, 10);
            };

            tempImg.onerror = () => {
              img.src = errorImage;
              img.classList.add('lazy-error');
            };

            // 停止观察
            observer.unobserve(img);
          }
        });
      },
      {
        // 提前 100px 开始加载
        rootMargin: '100px',
        threshold: 0.01,
      }
    );

    // 开始观察
    observer.observe(el);
    
    // 保存 observer 引用以便后续清理
    el._lazyLoadObserver = observer;
  },

  unmounted(el: LazyLoadElement) {
    // 清理 observer
    if (el._lazyLoadObserver) {
      el._lazyLoadObserver.disconnect();
      delete el._lazyLoadObserver;
    }
  },

  updated(el: LazyLoadElement, binding: DirectiveBinding) {
    // 如果图片 URL 改变，重新加载
    if (binding.value !== binding.oldValue) {
      // 清理旧的 observer
      if (el._lazyLoadObserver) {
        el._lazyLoadObserver.disconnect();
      }

      // 重新挂载
      lazyLoad.mounted?.(el, binding, {} as any, null);
    }
  },
};

export default lazyLoad;
