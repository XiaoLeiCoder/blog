/**
 * 项目展示类型定义
 */

export interface Project {
  id: string;
  name: string;
  description: string;
  coverImage?: string;
  screenshots?: string[];
  demoUrl?: string;
  githubUrl?: string;
  technologies?: string[];
  features?: string[];
  status: 'active' | 'inactive';
  order: number;
  viewCount: number;
  likeCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  technology?: string;
  sortBy?: 'createdAt' | 'order' | 'viewCount' | 'likeCount';
  order?: 'asc' | 'desc';
}

export interface ProjectFormData {
  name: string;
  description: string;
  coverImage?: string;
  screenshots?: string[];
  demoUrl?: string;
  githubUrl?: string;
  technologies?: string[];
  features?: string[];
  status: 'active' | 'inactive';
  order: number;
}
