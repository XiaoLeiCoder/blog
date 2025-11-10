// 分类相关 API
import { get, post, put, del } from '@/utils/request';
import type { Category } from '@/types';
import type { ApiResponse } from '@/types';

// 分类创建/更新参数
export interface CategoryFormData {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

// 获取所有分类
export function getCategoryList(): Promise<ApiResponse<Category[]>> {
  return get('/categories');
}

// 获取分类详情
export function getCategoryById(id: string): Promise<ApiResponse<Category>> {
  return get(`/categories/${id}`);
}

// 创建分类
export function createCategory(data: CategoryFormData): Promise<ApiResponse<Category>> {
  return post('/categories', data);
}

// 更新分类
export function updateCategory(id: string, data: CategoryFormData): Promise<ApiResponse<Category>> {
  return put(`/categories/${id}`, data);
}

// 删除分类
export function deleteCategory(id: string): Promise<ApiResponse<void>> {
  return del(`/categories/${id}`);
}
