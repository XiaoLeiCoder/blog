// 标签类型定义

export interface Tag {
  id: string;
  name: string;
  slug: string;
  color?: string;
  articleCount: number;
  createdAt: Date;
}
