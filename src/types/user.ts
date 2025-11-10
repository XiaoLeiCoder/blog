// 用户类型定义

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  nickname: string;
  avatar?: string;
  bio?: string;
  role: 'admin' | 'user';
  socialLinks?: {
    github?: string;
    twitter?: string;
    email?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
