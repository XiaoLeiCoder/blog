// HTTP 缓存配置工具

/**
 * HTTP 缓存策略枚举
 */
export enum CacheStrategy {
  /** 不缓存 */
  NO_CACHE = 'no-cache',
  /** 协商缓存 */
  NO_STORE = 'no-store',
  /** 强缓存（1小时） */
  SHORT = 'public, max-age=3600',
  /** 强缓存（1天） */
  MEDIUM = 'public, max-age=86400',
  /** 强缓存（1周） */
  LONG = 'public, max-age=604800',
  /** 强缓存（1年） */
  IMMUTABLE = 'public, max-age=31536000, immutable',
}

/**
 * 获取资源的缓存策略
 * @param url 资源 URL
 * @returns Cache-Control 头值
 */
export function getCacheStrategy(url: string): string {
  // HTML 文件不缓存
  if (url.endsWith('.html')) {
    return CacheStrategy.NO_CACHE;
  }

  // 带 hash 的静态资源永久缓存
  if (/\.[a-f0-9]{8,}\.(js|css|png|jpg|jpeg|gif|svg|woff2?|ttf|eot)$/i.test(url)) {
    return CacheStrategy.IMMUTABLE;
  }

  // JS 和 CSS 文件长期缓存
  if (/\.(js|css)$/i.test(url)) {
    return CacheStrategy.LONG;
  }

  // 图片文件中期缓存
  if (/\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(url)) {
    return CacheStrategy.MEDIUM;
  }

  // 字体文件长期缓存
  if (/\.(woff2?|ttf|eot|otf)$/i.test(url)) {
    return CacheStrategy.LONG;
  }

  // API 请求不缓存
  if (url.startsWith('/api/')) {
    return CacheStrategy.NO_CACHE;
  }

  // 默认短期缓存
  return CacheStrategy.SHORT;
}

/**
 * 为 fetch 请求添加缓存配置
 * @param url 请求 URL
 * @param init fetch 配置
 * @returns 带缓存配置的 fetch 配置
 */
export function withCache(url: string, init: RequestInit = {}): RequestInit {
  const cacheStrategy = getCacheStrategy(url);
  
  return {
    ...init,
    headers: {
      ...init.headers,
      'Cache-Control': cacheStrategy,
    },
  };
}

/**
 * Service Worker 缓存配置
 * 用于 PWA 应用的缓存策略
 */
export const SW_CACHE_CONFIG = {
  // 缓存名称
  CACHE_NAME: 'blog-v1',
  
  // 需要预缓存的资源
  PRECACHE_URLS: [
    '/',
    '/index.html',
    '/manifest.json',
  ],
  
  // 运行时缓存策略
  RUNTIME_CACHE: {
    // 图片：缓存优先
    images: {
      urlPattern: /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i,
      strategy: 'CacheFirst',
      cacheName: 'images-cache',
      expiration: {
        maxEntries: 100,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 天
      },
    },
    
    // 静态资源：缓存优先
    static: {
      urlPattern: /\.(js|css|woff2?|ttf|eot)$/i,
      strategy: 'CacheFirst',
      cacheName: 'static-cache',
      expiration: {
        maxEntries: 50,
        maxAgeSeconds: 7 * 24 * 60 * 60, // 7 天
      },
    },
    
    // API 请求：网络优先
    api: {
      urlPattern: /^https?:\/\/.*\/api\/.*/,
      strategy: 'NetworkFirst',
      cacheName: 'api-cache',
      expiration: {
        maxEntries: 50,
        maxAgeSeconds: 5 * 60, // 5 分钟
      },
    },
  },
};

/**
 * 清除过期的 HTTP 缓存
 * 通过检查 localStorage 中的版本号来决定是否清除缓存
 */
export function clearOutdatedCache() {
  const CACHE_VERSION_KEY = 'blog_cache_version';
  const CURRENT_VERSION = '1.0.0';
  
  const cachedVersion = localStorage.getItem(CACHE_VERSION_KEY);
  
  if (cachedVersion !== CURRENT_VERSION) {
    // 清除所有缓存
    if ('caches' in window) {
      caches.keys().then((names) => {
        names.forEach((name) => {
          caches.delete(name);
        });
      });
    }
    
    // 更新版本号
    localStorage.setItem(CACHE_VERSION_KEY, CURRENT_VERSION);
    console.log('缓存已清除并更新到版本:', CURRENT_VERSION);
  }
}

// 在应用启动时检查并清除过期缓存
if (typeof window !== 'undefined') {
  clearOutdatedCache();
}
