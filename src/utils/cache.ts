// 缓存工具
import { getStorage, setStorage, removeStorage } from './storage';

export interface CacheItem<T = any> {
  /** 缓存的数据 */
  data: T;
  /** 过期时间戳 */
  expireTime: number;
  /** 创建时间戳 */
  createTime: number;
}

export interface CacheOptions {
  /** 过期时间（毫秒），默认 5 分钟 */
  ttl?: number;
  /** 是否使用 sessionStorage，默认使用 localStorage */
  useSession?: boolean;
}

/**
 * 缓存管理类
 * 提供带过期时间的缓存功能
 */
export class CacheManager {
  private prefix: string;
  private useSession: boolean;

  constructor(prefix = 'blog_cache_', useSession = false) {
    this.prefix = prefix;
    this.useSession = useSession;
  }

  /**
   * 获取完整的缓存键名
   */
  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  /**
   * 获取存储对象
   */
  private getStorage() {
    return this.useSession ? sessionStorage : localStorage;
  }

  /**
   * 设置缓存
   * @param key 缓存键
   * @param data 缓存数据
   * @param options 缓存选项
   */
  set<T = any>(key: string, data: T, options: CacheOptions = {}): void {
    const { ttl = 5 * 60 * 1000 } = options; // 默认 5 分钟
    const now = Date.now();
    
    const cacheItem: CacheItem<T> = {
      data,
      expireTime: now + ttl,
      createTime: now,
    };

    const fullKey = this.getKey(key);
    setStorage(fullKey, cacheItem);
  }

  /**
   * 获取缓存
   * @param key 缓存键
   * @returns 缓存数据，如果不存在或已过期则返回 null
   */
  get<T = any>(key: string): T | null {
    const fullKey = this.getKey(key);
    const cacheItem = getStorage<CacheItem<T>>(fullKey);

    if (!cacheItem) {
      return null;
    }

    // 检查是否过期
    if (Date.now() > cacheItem.expireTime) {
      this.remove(key);
      return null;
    }

    return cacheItem.data;
  }

  /**
   * 检查缓存是否存在且未过期
   * @param key 缓存键
   */
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * 删除缓存
   * @param key 缓存键
   */
  remove(key: string): void {
    const fullKey = this.getKey(key);
    removeStorage(fullKey);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    const storage = this.getStorage();
    const keys = Object.keys(storage);
    
    keys.forEach((key) => {
      if (key.startsWith(this.prefix)) {
        storage.removeItem(key);
      }
    });
  }

  /**
   * 清理过期缓存
   */
  clearExpired(): void {
    const storage = this.getStorage();
    const keys = Object.keys(storage);
    const now = Date.now();

    keys.forEach((key) => {
      if (key.startsWith(this.prefix)) {
        try {
          const item = JSON.parse(storage.getItem(key) || '');
          if (item.expireTime && now > item.expireTime) {
            storage.removeItem(key);
          }
        } catch (error) {
          // 忽略解析错误
        }
      }
    });
  }

  /**
   * 获取缓存信息
   * @param key 缓存键
   */
  getInfo(key: string): { createTime: number; expireTime: number; ttl: number } | null {
    const fullKey = this.getKey(key);
    const cacheItem = getStorage<CacheItem>(fullKey);

    if (!cacheItem) {
      return null;
    }

    return {
      createTime: cacheItem.createTime,
      expireTime: cacheItem.expireTime,
      ttl: cacheItem.expireTime - cacheItem.createTime,
    };
  }
}

// 创建默认缓存实例
export const cache = new CacheManager();

// 创建 session 缓存实例
export const sessionCache = new CacheManager('blog_session_cache_', true);

/**
 * API 响应缓存装饰器
 * 用于缓存 API 请求结果
 */
export function cacheResponse(ttl = 5 * 60 * 1000) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      // 生成缓存键
      const cacheKey = `api_${propertyKey}_${JSON.stringify(args)}`;
      
      // 尝试从缓存获取
      const cachedData = cache.get(cacheKey);
      if (cachedData !== null) {
        console.log(`[Cache Hit] ${propertyKey}`);
        return cachedData;
      }

      // 调用原始方法
      console.log(`[Cache Miss] ${propertyKey}`);
      const result = await originalMethod.apply(this, args);

      // 缓存结果
      cache.set(cacheKey, result, { ttl });

      return result;
    };

    return descriptor;
  };
}

/**
 * 内存缓存类
 * 用于运行时的临时缓存，不持久化
 */
export class MemoryCache {
  private cache: Map<string, CacheItem>;
  private maxSize: number;

  constructor(maxSize = 100) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  set<T = any>(key: string, data: T, ttl = 5 * 60 * 1000): void {
    // 如果超过最大容量，删除最早的项
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    const now = Date.now();
    this.cache.set(key, {
      data,
      expireTime: now + ttl,
      createTime: now,
    });
  }

  get<T = any>(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    // 检查是否过期
    if (Date.now() > item.expireTime) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  remove(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  clearExpired(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expireTime) {
        this.cache.delete(key);
      }
    }
  }

  get size(): number {
    return this.cache.size;
  }
}

// 创建默认内存缓存实例
export const memoryCache = new MemoryCache();

// 定期清理过期缓存（每 10 分钟）
if (typeof window !== 'undefined') {
  setInterval(() => {
    cache.clearExpired();
    sessionCache.clearExpired();
    memoryCache.clearExpired();
  }, 10 * 60 * 1000);
}
