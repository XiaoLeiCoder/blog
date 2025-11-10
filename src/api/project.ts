/**
 * 项目展示相关 API
 */

import request from '@/utils/request';
import type { Project, ProjectListParams, ProjectFormData } from '@/types/project';
import type { ApiResponse, PaginatedResponse } from '@/types/common';

/**
 * 获取项目列表
 */
export function getProjectList(params?: ProjectListParams): Promise<ApiResponse<PaginatedResponse<Project>>> {
  return request.get('/api/projects', { params });
}

/**
 * 获取项目详情
 */
export function getProjectById(id: string): Promise<ApiResponse<Project>> {
  return request.get(`/api/projects/${id}`);
}

/**
 * 创建项目
 */
export function createProject(data: ProjectFormData): Promise<ApiResponse<Project>> {
  return request.post('/api/projects', data);
}

/**
 * 更新项目
 */
export function updateProject(id: string, data: Partial<ProjectFormData>): Promise<ApiResponse<Project>> {
  return request.put(`/api/projects/${id}`, data);
}

/**
 * 删除项目
 */
export function deleteProject(id: string): Promise<ApiResponse<void>> {
  return request.delete(`/api/projects/${id}`);
}

/**
 * 增加项目浏览量
 */
export function incrementProjectView(id: string): Promise<ApiResponse<void>> {
  return request.post(`/api/projects/${id}/view`);
}

/**
 * 点赞项目
 */
export function likeProject(id: string): Promise<ApiResponse<void>> {
  return request.post(`/api/projects/${id}/like`);
}
