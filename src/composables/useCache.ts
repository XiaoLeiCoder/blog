// 缓存 Composable
import { ref, type Ref } from 'vue';
import { cache, memoryCache, type CacheOptions } from '@/utils/cache';

export interface UseCacheOptions extends CacheOptions {
  /** 是否使用内存缓存 */
  useMemory?: boolean;
  /** 缓存键前缀 */
  keyPrefix?: string;
}

/**
 * 缓存 Composable
 * 提供响应式的缓存功能
 * 
 * @param key 缓存键
 * @param fetcher 数据获取函数
 * @param options 缓存选项
 */
export function useCache<T = any>(
  key: string | Ref<string>,
  fetcher: () => Promise<T>,
  options: UseCacheOptions = {}
) {
  const {
    ttl = 5 * 60 * 1000,
    useMemory = false,
    keyPrefix = '',
  } = options;

  const data = ref<T | null>(null) as Ref<T | null>;
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const cacheManager = useMemory ? memoryCache : cache;
  const cacheKey = typeof key === 'string' ? `${keyPrefix}${key}` : `${keyPrefix}${key.value}`;

  /**
   * 加载数据
   * @param forceRefresh 是否强制刷新
   */
  const load = async (forceRefresh = false) => {
    loading.value = true;
    error.value = null;

    try {
      // 如果不强制刷新，先尝试从缓存获取
      if (!forceRefresh) {
        const cachedData = cacheManager.get<T>(cacheKey);
        if (cachedData !== null) {
          data.value = cachedData;
          loading.value = false;
          return cachedData;
        }
      }

      // 从 fetcher 获取数据
      const result = await fetcher();
      data.value = result;

      // 缓存数据
      cacheManager.set(cacheKey, result, ttl);

      return result;
    } catch (err) {
      error.value = err as Error;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  /**
   * 刷新数据
   */
  const refresh = () => load(true);

  /**
   * 清除缓存
   */
  const clear = () => {
    cacheManager.remove(cacheKey);
    data.value = null;
  };

  return {
    data,
    loading,
    error,
    load,
    refresh,
    clear,
  };
}

/**
 * 请求去重 Map
 * 防止同一个请求同时发起多次
 */
const pendingRequests = new Map<string, Promise<any>>();

/**
 * 带缓存和去重的请求 Composable
 * 
 * @param key 请求键
 * @param fetcher 数据获取函数
 * @param options 缓存选项
 */
export function useCachedRequest<T = any>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseCacheOptions = {}
) {
  const {
    ttl = 5 * 60 * 1000,
    useMemory = false,
  } = options;

  const data = ref<T | null>(null) as Ref<T | null>;
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const cacheManager = useMemory ? memoryCache : cache;

  /**
   * 执行请求
   * @param forceRefresh 是否强制刷新
   */
  const execute = async (forceRefresh = false): Promise<T> => {
    // 如果不强制刷新，先尝试从缓存获取
    if (!forceRefresh) {
      const cachedData = cacheManager.get<T>(key);
      if (cachedData !== null) {
        data.value = cachedData;
        return cachedData;
      }
    }

    // 检查是否有相同的请求正在进行
    if (pendingRequests.has(key)) {
      return pendingRequests.get(key)!;
    }

    loading.value = true;
    error.value = null;

    // 创建请求 Promise
    const requestPromise = fetcher()
      .then((result) => {
        data.value = result;
        // 缓存结果
        cacheManager.set(key, result, ttl);
        return result;
      })
      .catch((err) => {
        error.value = err as Error;
        throw err;
      })
      .finally(() => {
        loading.value = false;
        // 请求完成后移除
        pendingRequests.delete(key);
      });

    // 保存到 pending map
    pendingRequests.set(key, requestPromise);

    return requestPromise;
  };

  /**
   * 刷新数据
   */
  const refresh = () => execute(true);

  /**
   * 清除缓存
   */
  const clear = () => {
    cacheManager.remove(key);
    data.value = null;
  };

  return {
    data,
    loading,
    error,
    execute,
    refresh,
    clear,
  };
}
