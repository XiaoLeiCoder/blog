// 本地存储工具

/**
 * 存储数据到 localStorage
 * @param key 键名
 * @param value 值（会自动序列化为 JSON）
 */
export function setStorage<T = any>(key: string, value: T): void {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error('存储数据失败:', error);
  }
}

/**
 * 从 localStorage 获取数据
 * @param key 键名
 * @param defaultValue 默认值（当键不存在时返回）
 * @returns 解析后的值或默认值
 */
export function getStorage<T = any>(key: string, defaultValue?: T): T | null {
  try {
    const item = localStorage.getItem(key);
    if (item === null) {
      return defaultValue ?? null;
    }
    return JSON.parse(item) as T;
  } catch (error) {
    console.error('获取数据失败:', error);
    return defaultValue ?? null;
  }
}

/**
 * 从 localStorage 删除数据
 * @param key 键名
 */
export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('删除数据失败:', error);
  }
}

/**
 * 清空 localStorage
 */
export function clearStorage(): void {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('清空存储失败:', error);
  }
}

/**
 * 存储数据到 sessionStorage
 * @param key 键名
 * @param value 值（会自动序列化为 JSON）
 */
export function setSessionStorage<T = any>(key: string, value: T): void {
  try {
    const serializedValue = JSON.stringify(value);
    sessionStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error('存储会话数据失败:', error);
  }
}

/**
 * 从 sessionStorage 获取数据
 * @param key 键名
 * @param defaultValue 默认值（当键不存在时返回）
 * @returns 解析后的值或默认值
 */
export function getSessionStorage<T = any>(key: string, defaultValue?: T): T | null {
  try {
    const item = sessionStorage.getItem(key);
    if (item === null) {
      return defaultValue ?? null;
    }
    return JSON.parse(item) as T;
  } catch (error) {
    console.error('获取会话数据失败:', error);
    return defaultValue ?? null;
  }
}

/**
 * 从 sessionStorage 删除数据
 * @param key 键名
 */
export function removeSessionStorage(key: string): void {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error('删除会话数据失败:', error);
  }
}

/**
 * 清空 sessionStorage
 */
export function clearSessionStorage(): void {
  try {
    sessionStorage.clear();
  } catch (error) {
    console.error('清空会话存储失败:', error);
  }
}
