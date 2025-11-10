// 评论相关 API
import { get, post, put, del } from '@/utils/request';
import type { Comment } from '@/types';
import type { ApiResponse, PaginationParams, PaginationResponse } from '@/types';

// 评论列表查询参数
export interface CommentListParams extends PaginationParams {
  articleId?: string;
  status?: 'pending' | 'approved' | 'rejected';
}

// 评论发表参数
export interface CommentFormData {
  articleId: string;
  content: string;
  parentId?: string;
  author: {
    name: string;
    email: string;
    isAnonymous: boolean;
  };
}

// 评论审核参数
export interface CommentUpdateData {
  status: 'pending' | 'approved' | 'rejected';
}

// 获取评论列表
export function getCommentList(params: CommentListParams): Promise<ApiResponse<PaginationResponse<Comment>>> {
  return get('/comments', params);
}

// 发表评论
export function createComment(data: CommentFormData): Promise<ApiResponse<Comment>> {
  return post('/comments', data);
}

// 更新评论状态（审核）
export function updateComment(id: string, data: CommentUpdateData): Promise<ApiResponse<Comment>> {
  return put(`/comments/${id}`, data);
}

// 删除评论
export function deleteComment(id: string): Promise<ApiResponse<void>> {
  return del(`/comments/${id}`);
}
