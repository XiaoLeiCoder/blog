// Axios 请求封装
import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type AxiosError } from 'axios';
import type { ApiResponse } from '@/types';
import { memoryCache } from './cache';
import { handleAxiosError } from './errorHandler';

// 创建 axios 实例
const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求缓存配置接口
export interface RequestCacheConfig {
  /** 是否启用缓存 */
  cache?: boolean;
  /** 缓存时间（毫秒） */
  cacheTTL?: number;
  /** 缓存键（默认使用 url + params） */
  cacheKey?: string;
}

// 扩展 AxiosRequestConfig 以支持缓存配置
declare module 'axios' {
  export interface AxiosRequestConfig extends RequestCacheConfig {}
}

// 生成缓存键
function generateCacheKey(config: AxiosRequestConfig): string {
  const { url, method, params, data } = config;
  return `request_${method}_${url}_${JSON.stringify(params)}_${JSON.stringify(data)}`;
}

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 从 localStorage 获取 token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 处理缓存
    if (config.cache && config.method?.toLowerCase() === 'get') {
      const cacheKey = config.cacheKey || generateCacheKey(config);
      const cachedData = memoryCache.get(cacheKey);
      
      if (cachedData !== null) {
        // 返回缓存数据（通过特殊标记）
        config.adapter = () => {
          return Promise.resolve({
            data: cachedData,
            status: 200,
            statusText: 'OK (Cached)',
            headers: {},
            config,
          } as AxiosResponse);
        };
      }
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { data, config } = response;
    
    // 如果返回的状态码为 200，说明接口请求成功
    if (response.status === 200) {
      // 缓存 GET 请求的响应
      if (config.cache && config.method?.toLowerCase() === 'get') {
        const cacheKey = config.cacheKey || generateCacheKey(config);
        const cacheTTL = config.cacheTTL || 5 * 60 * 1000; // 默认 5 分钟
        memoryCache.set(cacheKey, data, cacheTTL);
      }

      return data as any;
    }
    
    // 否则的话抛出错误
    return Promise.reject(new Error(data.message || '请求失败'));
  },
  (error: AxiosError<ApiResponse>) => {
    // 使用统一的错误处理器
    handleAxiosError(error);
    return Promise.reject(error);
  }
);

// 封装 GET 请求
export function get<T = any>(
  url: string,
  params?: any,
  config?: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  return request.get(url, { params, ...config });
}

// 封装 POST 请求
export function post<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  return request.post(url, data, config);
}

// 封装 PUT 请求
export function put<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  return request.put(url, data, config);
}

// 封装 DELETE 请求
export function del<T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  return request.delete(url, config);
}

// 封装文件上传
export function upload<T = any>(
  url: string,
  file: File,
  onProgress?: (progressEvent: any) => void
): Promise<ApiResponse<T>> {
  const formData = new FormData();
  formData.append('file', file);
  
  return request.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: onProgress,
  });
}

export default request;
