// 评论类型定义

export interface Comment {
  id: string;
  articleId: string;
  content: string;
  author: {
    id?: string;
    name: string;
    email: string;
    avatar?: string;
    isAnonymous: boolean;
  };
  parentId?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  replies?:Object
}
