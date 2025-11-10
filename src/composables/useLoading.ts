// 加载状态管理 Composable
import { ref, type Ref } from 'vue';

export interface UseLoadingReturn {
  loading: Ref<boolean>;
  startLoading: () => void;
  stopLoading: () => void;
  withLoading: <T>(fn: () => Promise<T>) => Promise<T>;
}

/**
 * 加载状态管理
 */
export function useLoading(initialValue = false): UseLoadingReturn {
  const loading = ref(initialValue);

  const startLoading = () => {
    loading.value = true;
  };

  const stopLoading = () => {
    loading.value = false;
  };

  /**
   * 包装异步函数，自动管理加载状态
   */
  const withLoading = async <T>(fn: () => Promise<T>): Promise<T> => {
    try {
      startLoading();
      return await fn();
    } finally {
      stopLoading();
    }
  };

  return {
    loading,
    startLoading,
    stopLoading,
    withLoading,
  };
}

/**
 * 多个加载状态管理
 */
export function useMultipleLoading() {
  const loadingStates = ref<Record<string, boolean>>({});

  const setLoading = (key: string, value: boolean) => {
    loadingStates.value[key] = value;
  };

  const isLoading = (key: string): boolean => {
    return loadingStates.value[key] || false;
  };

  const withLoading = async <T>(key: string, fn: () => Promise<T>): Promise<T> => {
    try {
      setLoading(key, true);
      return await fn();
    } finally {
      setLoading(key, false);
    }
  };

  return {
    loadingStates,
    setLoading,
    isLoading,
    withLoading,
  };
}
