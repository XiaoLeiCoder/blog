// 分类类型定义

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  articleCount: number;
  createdAt: Date;
}
