/**
 * 资源类型定义
 */

export interface Resource {
  id: string;
  name: string;
  description: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
  downloadCount: number;
  category?: string;
  tags?: string[];
  coverImage?: string;
  version?: string;
  author?: {
    id: string;
    name: string;
  };
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface ResourceListParams {
  page?: number;
  pageSize?: number;
  category?: string;
  keyword?: string;
  sortBy?: 'createdAt' | 'downloadCount' | 'name';
  order?: 'asc' | 'desc';
}

export interface ResourceFormData {
  name: string;
  description: string;
  file?: File;
  fileUrl?: string;
  category?: string;
  tags?: string[];
  coverImage?: string;
  version?: string;
  status: 'active' | 'inactive';
}
