// 用户状态管理
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User } from '@/types';
import { getStorage, setStorage, removeStorage } from '@/utils/storage';

// 存储键名
const TOKEN_KEY = 'blog_token';
const USER_KEY = 'blog_user';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  nickname: string;
}

export const useUserStore = defineStore('user', () => {
  // 状态
  const currentUser = ref<User | null>(getStorage<User>(USER_KEY));
  const token = ref<string | null>(getStorage<string>(TOKEN_KEY));

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!currentUser.value);
  const isAdmin = computed(() => currentUser.value?.role === 'admin');

  /**
   * 登录
   */
  async function login(credentials: LoginCredentials): Promise<void> {
    try {
      // TODO: 调用登录 API
      // const response = await authApi.login(credentials);
      
      // 模拟 API 响应
      const mockToken = 'mock_jwt_token_' + Date.now();
      const mockUser: User = {
        id: '1',
        username: credentials.username,
        email: 'user@example.com',
        password: '',
        nickname: credentials.username,
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // 保存 token 和用户信息
      token.value = mockToken;
      currentUser.value = mockUser;

      // 持久化到 localStorage
      setStorage(TOKEN_KEY, mockToken);
      setStorage(USER_KEY, mockUser);
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    }
  }

  /**
   * 注册
   */
  async function register(userData: RegisterData): Promise<void> {
    try {
      // TODO: 调用注册 API
      // const response = await authApi.register(userData);
      
      // 模拟 API 响应
      const mockToken = 'mock_jwt_token_' + Date.now();
      const mockUser: User = {
        id: Date.now().toString(),
        username: userData.username,
        email: userData.email,
        password: '',
        nickname: userData.nickname,
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // 保存 token 和用户信息
      token.value = mockToken;
      currentUser.value = mockUser;

      // 持久化到 localStorage
      setStorage(TOKEN_KEY, mockToken);
      setStorage(USER_KEY, mockUser);
    } catch (error) {
      console.error('注册失败:', error);
      throw error;
    }
  }

  /**
   * 登出
   */
  async function logout(): Promise<void> {
    try {
      // TODO: 调用登出 API
      // await authApi.logout();

      // 清除状态
      token.value = null;
      currentUser.value = null;

      // 清除持久化数据
      removeStorage(TOKEN_KEY);
      removeStorage(USER_KEY);
    } catch (error) {
      console.error('登出失败:', error);
      throw error;
    }
  }

  /**
   * 获取用户信息
   */
  async function fetchProfile(): Promise<void> {
    try {
      if (!token.value) {
        throw new Error('未登录');
      }

      // TODO: 调用获取用户信息 API
      // const response = await authApi.getProfile();
      // currentUser.value = response.data;
      
      // 模拟：从 localStorage 恢复
      const storedUser = getStorage<User>(USER_KEY);
      if (storedUser) {
        currentUser.value = storedUser;
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
      throw error;
    }
  }

  /**
   * 更新用户信息
   */
  async function updateProfile(data: Partial<User>): Promise<void> {
    try {
      if (!currentUser.value) {
        throw new Error('未登录');
      }

      // TODO: 调用更新用户信息 API
      // const response = await authApi.updateProfile(data);
      
      // 更新本地状态
      currentUser.value = {
        ...currentUser.value,
        ...data,
        updatedAt: new Date(),
      };

      // 持久化
      setStorage(USER_KEY, currentUser.value);
    } catch (error) {
      console.error('更新用户信息失败:', error);
      throw error;
    }
  }

  return {
    // 状态
    currentUser,
    token,
    // 计算属性
    isAuthenticated,
    isAdmin,
    // 方法
    login,
    register,
    logout,
    fetchProfile,
    updateProfile,
  };
});
