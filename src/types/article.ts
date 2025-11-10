// 文章类型定义

export interface Article {
  id: string;
  title: string;
  content: string;
  summary: string;
  coverImage?: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    articleCount: number;
    createdAt: Date;
  };
  tags: Array<{
    id: string;
    name: string;
    slug: string;
    color?: string;
    articleCount: number;
    createdAt: Date;
  }>;
  status: 'draft' | 'published';
  viewCount: number;
  likeCount: number;
  commentCount: number;
  seo: {
    title?: string;
    keywords?: string;
    description?: string;
  };
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}
