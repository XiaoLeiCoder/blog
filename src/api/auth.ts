// 认证相关 API
import { post, get, put } from '@/utils/request';
import type { User } from '@/types';
import type { ApiResponse } from '@/types';

// 注册参数
export interface RegisterParams {
  username: string;
  email: string;
  password: string;
  nickname: string;
}

// 登录参数
export interface LoginParams {
  username: string;
  password: string;
}

// 登录响应
export interface LoginResponse {
  token: string;
  user: User;
}

// 用户注册
export function register(data: RegisterParams): Promise<ApiResponse<User>> {
  return post('/auth/register', data);
}

// 用户登录
export function login(data: LoginParams): Promise<ApiResponse<LoginResponse>> {
  return post('/auth/login', data);
}

// 用户登出
export function logout(): Promise<ApiResponse<void>> {
  return post('/auth/logout');
}

// 获取当前用户信息
export function getProfile(): Promise<ApiResponse<User>> {
  return get('/auth/profile');
}

// 更新用户信息
export function updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
  return put('/auth/profile', data);
}
