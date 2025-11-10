// 友情链接类型定义

export interface FriendLink {
  id: string;
  name: string;
  url: string;
  logo?: string;
  description?: string;
  order: number;
  status: 'active' | 'inactive';
  createdAt: Date;
}
