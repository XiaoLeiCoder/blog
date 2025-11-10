// 表单验证工具

/**
 * 验证邮箱格式
 * @param email 邮箱地址
 * @returns 是否有效
 */
export function validateEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * 验证手机号格式（中国大陆）
 * @param phone 手机号
 * @returns 是否有效
 */
export function validatePhone(phone: string): boolean {
  const regex = /^1[3-9]\d{9}$/;
  return regex.test(phone);
}

/**
 * 验证用户名格式（4-16位字母、数字、下划线）
 * @param username 用户名
 * @returns 是否有效
 */
export function validateUsername(username: string): boolean {
  const regex = /^[a-zA-Z0-9_]{4,16}$/;
  return regex.test(username);
}

/**
 * 验证密码强度（至少8位，包含字母和数字）
 * @param password 密码
 * @returns 是否有效
 */
export function validatePassword(password: string): boolean {
  const regex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;
  return regex.test(password);
}

/**
 * 验证 URL 格式
 * @param url URL 地址
 * @returns 是否有效
 */
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 验证是否为空
 * @param value 值
 * @returns 是否为空
 */
export function isEmpty(value: any): boolean {
  if (value === null || value === undefined) {
    return true;
  }
  
  if (typeof value === 'string') {
    return value.trim().length === 0;
  }
  
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  
  if (typeof value === 'object') {
    return Object.keys(value).length === 0;
  }
  
  return false;
}

/**
 * 验证字符串长度范围
 * @param value 字符串
 * @param min 最小长度
 * @param max 最大长度
 * @returns 是否在范围内
 */
export function validateLength(value: string, min: number, max: number): boolean {
  const length = value.trim().length;
  return length >= min && length <= max;
}

/**
 * 验证数字范围
 * @param value 数字
 * @param min 最小值
 * @param max 最大值
 * @returns 是否在范围内
 */
export function validateRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * 验证文件类型
 * @param file 文件对象
 * @param allowedTypes 允许的文件类型数组（如 ['image/jpeg', 'image/png']）
 * @returns 是否为允许的类型
 */
export function validateFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

/**
 * 验证文件大小
 * @param file 文件对象
 * @param maxSize 最大大小（字节）
 * @returns 是否在允许的大小范围内
 */
export function validateFileSize(file: File, maxSize: number): boolean {
  return file.size <= maxSize;
}

/**
 * 验证图片文件
 * @param file 文件对象
 * @param maxSize 最大大小（字节），默认 5MB
 * @returns 是否为有效的图片文件
 */
export function validateImage(file: File, maxSize: number = 5 * 1024 * 1024): boolean {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  return validateFileType(file, allowedTypes) && validateFileSize(file, maxSize);
}

/**
 * Ant Design Vue 表单验证规则生成器
 */
export const formRules = {
  /**
   * 必填规则
   */
  required: (message: string = '此项为必填项') => ({
    required: true,
    message,
    trigger: 'blur',
  }),
  
  /**
   * 邮箱验证规则
   */
  email: (message: string = '请输入有效的邮箱地址') => ({
    validator: (_rule: any, value: string) => {
      if (!value || validateEmail(value)) {
        return Promise.resolve();
      }
      return Promise.reject(message);
    },
    trigger: 'blur',
  }),
  
  /**
   * 手机号验证规则
   */
  phone: (message: string = '请输入有效的手机号') => ({
    validator: (_rule: any, value: string) => {
      if (!value || validatePhone(value)) {
        return Promise.resolve();
      }
      return Promise.reject(message);
    },
    trigger: 'blur',
  }),
  
  /**
   * 用户名验证规则
   */
  username: (message: string = '用户名为4-16位字母、数字或下划线') => ({
    validator: (_rule: any, value: string) => {
      if (!value || validateUsername(value)) {
        return Promise.resolve();
      }
      return Promise.reject(message);
    },
    trigger: 'blur',
  }),
  
  /**
   * 密码验证规则
   */
  password: (message: string = '密码至少8位，需包含字母和数字') => ({
    validator: (_rule: any, value: string) => {
      if (!value || validatePassword(value)) {
        return Promise.resolve();
      }
      return Promise.reject(message);
    },
    trigger: 'blur',
  }),
  
  /**
   * 长度范围验证规则
   */
  length: (min: number, max: number, message?: string) => ({
    validator: (_rule: any, value: string) => {
      if (!value || validateLength(value, min, max)) {
        return Promise.resolve();
      }
      return Promise.reject(message || `长度应在${min}-${max}个字符之间`);
    },
    trigger: 'blur',
  }),
  
  /**
   * URL 验证规则
   */
  url: (message: string = '请输入有效的 URL 地址') => ({
    validator: (_rule: any, value: string) => {
      if (!value || validateUrl(value)) {
        return Promise.resolve();
      }
      return Promise.reject(message);
    },
    trigger: 'blur',
  }),
};
