// 友情链接相关 API
import { get, post, put, del } from '@/utils/request';
import type { FriendLink } from '@/types';
import type { ApiResponse } from '@/types';

// 友情链接创建/更新参数
export interface FriendLinkFormData {
  name: string;
  url: string;
  logo?: string;
  description?: string;
  order: number;
  status: 'active' | 'inactive';
}

// 获取所有友情链接
export function getFriendLinkList(): Promise<ApiResponse<FriendLink[]>> {
  return get('/friend-links');
}

// 获取友情链接详情
export function getFriendLinkById(id: string): Promise<ApiResponse<FriendLink>> {
  return get(`/friend-links/${id}`);
}

// 创建友情链接
export function createFriendLink(data: FriendLinkFormData): Promise<ApiResponse<FriendLink>> {
  return post('/friend-links', data);
}

// 更新友情链接
export function updateFriendLink(id: string, data: FriendLinkFormData): Promise<ApiResponse<FriendLink>> {
  return put(`/friend-links/${id}`, data);
}

// 删除友情链接
export function deleteFriendLink(id: string): Promise<ApiResponse<void>> {
  return del(`/friend-links/${id}`);
}
