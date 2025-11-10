// 标签相关 API
import { get, post, put, del } from '@/utils/request';
import type { Tag } from '@/types';
import type { ApiResponse } from '@/types';

// 标签创建/更新参数
export interface TagFormData {
  name: string;
  slug: string;
  color?: string;
}

// 获取所有标签
export function getTagList(): Promise<ApiResponse<Tag[]>> {
  return get('/tags');
}

// 获取标签详情
export function getTagById(id: string): Promise<ApiResponse<Tag>> {
  return get(`/tags/${id}`);
}

// 创建标签
export function createTag(data: TagFormData): Promise<ApiResponse<Tag>> {
  return post('/tags', data);
}

// 更新标签
export function updateTag(id: string, data: TagFormData): Promise<ApiResponse<Tag>> {
  return put(`/tags/${id}`, data);
}

// 删除标签
export function deleteTag(id: string): Promise<ApiResponse<void>> {
  return del(`/tags/${id}`);
}
