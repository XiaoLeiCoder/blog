/**
 * 资源下载相关 API
 */

import request from '@/utils/request';
import type { Resource, ResourceListParams, ResourceFormData } from '@/types/resource';
import type { ApiResponse, PaginatedResponse } from '@/types/common';

/**
 * 获取资源列表
 */
export function getResourceList(params?: ResourceListParams): Promise<ApiResponse<PaginatedResponse<Resource>>> {
  return request.get('/api/resources', { params });
}

/**
 * 获取资源详情
 */
export function getResourceById(id: string): Promise<ApiResponse<Resource>> {
  return request.get(`/api/resources/${id}`);
}

/**
 * 创建资源
 */
export function createResource(data: ResourceFormData): Promise<ApiResponse<Resource>> {
  return request.post('/api/resources', data);
}

/**
 * 更新资源
 */
export function updateResource(id: string, data: Partial<ResourceFormData>): Promise<ApiResponse<Resource>> {
  return request.put(`/api/resources/${id}`, data);
}

/**
 * 删除资源
 */
export function deleteResource(id: string): Promise<ApiResponse<void>> {
  return request.delete(`/api/resources/${id}`);
}

/**
 * 增加下载次数
 */
export function incrementDownloadCount(id: string): Promise<ApiResponse<void>> {
  return request.post(`/api/resources/${id}/download`);
}

/**
 * 下载资源
 */
export function downloadResource(id: string): Promise<void> {
  return incrementDownloadCount(id).then(() => {
    // 触发浏览器下载
    window.open(`/api/resources/${id}/file`, '_blank');
  });
}
