// 文章相关 API
import { get, post, put, del } from '@/utils/request';
import type { Article } from '@/types';
import type { ApiResponse, PaginationParams, PaginationResponse } from '@/types';

// 文章列表查询参数
export interface ArticleListParams extends PaginationParams {
  categoryId?: string;
  tagId?: string;
  keyword?: string;
  status?: 'draft' | 'published';
  sortBy?: 'createdAt' | 'updatedAt' | 'viewCount' | 'likeCount';
  sortOrder?: 'asc' | 'desc';
}

// 文章创建/更新参数
export interface ArticleFormData {
  title: string;
  content: string;
  summary: string;
  coverImage?: string;
  categoryId: string;
  tagIds: string[];
  status: 'draft' | 'published';
  seo?: {
    title?: string;
    keywords?: string;
    description?: string;
  };
}

// 获取文章列表（支持分页、筛选、搜索）
export function getArticleList(params: ArticleListParams): Promise<ApiResponse<PaginationResponse<Article>>> {
  return get('/articles', params);
}

// 获取文章详情
export function getArticleById(id: string): Promise<ApiResponse<Article>> {
  return get(`/articles/${id}`);
}

// 创建文章
export function createArticle(data: ArticleFormData): Promise<ApiResponse<Article>> {
  return post('/articles', data);
}

// 更新文章
export function updateArticle(id: string, data: ArticleFormData): Promise<ApiResponse<Article>> {
  return put(`/articles/${id}`, data);
}

// 删除文章
export function deleteArticle(id: string): Promise<ApiResponse<void>> {
  return del(`/articles/${id}`);
}

// 文章点赞
export function likeArticle(id: string): Promise<ApiResponse<{ likeCount: number }>> {
  return post(`/articles/${id}/like`);
}

// 增加文章浏览量
export function viewArticle(id: string): Promise<ApiResponse<{ viewCount: number }>> {
  return post(`/articles/${id}/view`);
}
