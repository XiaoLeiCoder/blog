// 全局错误处理工具
import { message, notification } from 'ant-design-vue';
import type { AxiosError } from 'axios';
import type { ComponentPublicInstance } from 'vue';
import type { ApiResponse } from '@/types';

/**
 * 错误类型枚举
 */
export enum ErrorType {
  NETWORK = 'NETWORK',
  AUTH = 'AUTH',
  PERMISSION = 'PERMISSION',
  NOT_FOUND = 'NOT_FOUND',
  SERVER = 'SERVER',
  VALIDATION = 'VALIDATION',
  UNKNOWN = 'UNKNOWN',
}

/**
 * 错误信息接口
 */
export interface ErrorInfo {
  type: ErrorType;
  message: string;
  code?: number;
  details?: any;
}

/**
 * 错误处理配置
 */
export interface ErrorHandlerConfig {
  showMessage?: boolean;
  showNotification?: boolean;
  logError?: boolean;
  redirectOnAuth?: boolean;
}

const defaultConfig: ErrorHandlerConfig = {
  showMessage: true,
  showNotification: false,
  logError: true,
  redirectOnAuth: true,
};

/**
 * 解析 Axios 错误
 */
export function parseAxiosError(error: AxiosError<ApiResponse>): ErrorInfo {
  if (error.response) {
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return {
          type: ErrorType.VALIDATION,
          message: data?.message || '请求参数错误',
          code: status,
          details: data,
        };
      case 401:
        return {
          type: ErrorType.AUTH,
          message: data?.message || '请先登录',
          code: status,
        };
      case 403:
        return {
          type: ErrorType.PERMISSION,
          message: data?.message || '权限不足',
          code: status,
        };
      case 404:
        return {
          type: ErrorType.NOT_FOUND,
          message: data?.message || '资源不存在',
          code: status,
        };
      case 500:
      case 502:
      case 503:
      case 504:
        return {
          type: ErrorType.SERVER,
          message: data?.message || '服务器错误，请稍后重试',
          code: status,
        };
      default:
        return {
          type: ErrorType.UNKNOWN,
          message: data?.message || '请求失败',
          code: status,
          details: data,
        };
    }
  } else if (error.request) {
    return {
      type: ErrorType.NETWORK,
      message: '网络错误，请检查网络连接',
    };
  } else {
    return {
      type: ErrorType.UNKNOWN,
      message: error.message || '请求配置错误',
    };
  }
}

/**
 * 处理错误
 */
export function handleError(
  errorInfo: ErrorInfo,
  config: ErrorHandlerConfig = {}
): void {
  const finalConfig = { ...defaultConfig, ...config };

  // 记录错误日志
  if (finalConfig.logError) {
    console.error('[Error Handler]', errorInfo);
  }

  // 显示错误消息
  if (finalConfig.showMessage) {
    message.error(errorInfo.message);
  }

  // 显示通知
  if (finalConfig.showNotification) {
    notification.error({
      message: '错误',
      description: errorInfo.message,
      duration: 4.5,
    });
  }

  // 处理认证错误
  if (errorInfo.type === ErrorType.AUTH && finalConfig.redirectOnAuth) {
    localStorage.removeItem('token');
    setTimeout(() => {
      window.location.href = '/auth/login';
    }, 1000);
  }
}

/**
 * 处理 Axios 错误（组合函数）
 */
export function handleAxiosError(
  error: AxiosError<ApiResponse>,
  config?: ErrorHandlerConfig
): void {
  const errorInfo = parseAxiosError(error);
  handleError(errorInfo, config);
}

/**
 * 全局错误处理器（用于 Vue errorHandler）
 */
export function globalErrorHandler(
  err: unknown,
  instance: ComponentPublicInstance | null,
  info: string
): void {
  console.error('[Vue Error Handler]', {
    error: err,
    component: instance?.$options?.name || 'Unknown',
    info,
  });

  // 显示友好的错误提示
  message.error('应用程序发生错误，请刷新页面重试');
}

/**
 * 未捕获的 Promise 错误处理器
 */
export function unhandledRejectionHandler(event: PromiseRejectionEvent): void {
  console.error('[Unhandled Promise Rejection]', event.reason);
  
  // 如果是 Axios 错误，使用专门的处理器
  if (event.reason?.isAxiosError) {
    handleAxiosError(event.reason, { showMessage: false, showNotification: true });
  } else {
    message.error('发生未知错误，请稍后重试');
  }
  
  event.preventDefault();
}

/**
 * 全局错误监听器
 */
export function setupGlobalErrorHandlers(): void {
  // 监听未捕获的 Promise 错误
  window.addEventListener('unhandledrejection', unhandledRejectionHandler);
  
  // 监听全局错误
  window.addEventListener('error', (event) => {
    console.error('[Global Error]', event.error);
    event.preventDefault();
  });
}
