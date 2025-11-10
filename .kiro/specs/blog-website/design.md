# 博客网站设计文档

## 概述

本博客网站采用前后端分离架构，前端使用 Vue 3 + TypeScript + Vite 技术栈，配合 Ant Design Vue 组件库和 Tailwind CSS 进行 UI 开发。后端采用 RESTful API 设计，支持完整的博客内容管理、用户认证和互动功能。

### 技术栈

**前端:**
- Vue 3 (Composition API)
- TypeScript
- Vite
- Vue Router 4
- Pinia (状态管理)
- Ant Design Vue (UI 组件库)
- Tailwind CSS (样式框架)
- Axios (HTTP 客户端)

**后端 (建议):**
- Node.js + Express / Koa
- MongoDB / MySQL (数据库)
- JWT (身份认证)

## 架构设计

### 系统架构图

```mermaid
graph TB
    subgraph "前端层"
        A[Vue 3 应用]
        B[Vue Router]
        C[Pinia Store]
        D[Ant Design Vue]
    end
    
    subgraph "API 层"
        E[RESTful API]
        F[认证中间件]
        G[文件上传服务]
    end
    
    subgraph "业务逻辑层"
        H[文章服务]
        I[用户服务]
        J[评论服务]
        K[分类标签服务]
    end
    
    subgraph "数据层"
        L[(数据库)]
        M[文件存储]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    E --> F
    E --> G
    F --> H
    F --> I
    F --> J
    F --> K
    H --> L
    I --> L
    J --> L
    K --> L
    G --> M
```

### 前端目录结构

```
src/
├── api/                    # API 接口封装
│   ├── article.ts         # 文章相关 API
│   ├── auth.ts            # 认证相关 API
│   ├── comment.ts         # 评论相关 API
│   ├── category.ts        # 分类相关 API
│   ├── tag.ts             # 标签相关 API
│   └── index.ts           # API 统一导出
├── assets/                 # 静态资源
│   ├── images/            # 图片资源
│   └── styles/            # 全局样式
├── components/             # 公共组件
│   ├── common/            # 通用组件
│   │   ├── Header.vue     # 头部导航
│   │   ├── Footer.vue     # 底部信息
│   │   ├── Sidebar.vue    # 侧边栏
│   │   └── Loading.vue    # 加载组件
│   ├── article/           # 文章相关组件
│   │   ├── ArticleCard.vue      # 文章卡片
│   │   ├── ArticleList.vue      # 文章列表
│   │   ├── ArticleToc.vue       # 文章目录
│   │   └── MarkdownEditor.vue   # Markdown 编辑器
│   └── comment/           # 评论相关组件
│       ├── CommentList.vue      # 评论列表
│       └── CommentForm.vue      # 评论表单
├── composables/            # 组合式函数
│   ├── useTheme.ts        # 主题切换
│   ├── useFontSize.ts     # 字体大小
│   ├── useAuth.ts         # 认证逻辑
│   └── usePagination.ts   # 分页逻辑
├── layouts/                # 布局组件
│   ├── DefaultLayout.vue  # 默认布局
│   ├── AdminLayout.vue    # 后台布局
│   └── BlankLayout.vue    # 空白布局
├── router/                 # 路由配置
│   ├── index.ts           # 路由主文件
│   └── guards.ts          # 路由守卫
├── stores/                 # Pinia 状态管理
│   ├── user.ts            # 用户状态
│   ├── article.ts         # 文章状态
│   ├── theme.ts           # 主题状态
│   └── index.ts           # Store 统一导出
├── types/                  # TypeScript 类型定义
│   ├── article.ts         # 文章类型
│   ├── user.ts            # 用户类型
│   ├── comment.ts         # 评论类型
│   └── common.ts          # 通用类型
├── utils/                  # 工具函数
│   ├── request.ts         # Axios 封装
│   ├── storage.ts         # 本地存储
│   ├── format.ts          # 格式化工具
│   └── validate.ts        # 验证工具
├── views/                  # 页面组件
│   ├── home/              # 首页
│   │   └── Index.vue
│   ├── article/           # 文章页面
│   │   ├── List.vue       # 文章列表
│   │   └── Detail.vue     # 文章详情
│   ├── category/          # 分类页面
│   │   └── Index.vue
│   ├── tag/               # 标签页面
│   │   └── Index.vue
│   ├── about/             # 关于页面
│   │   └── Index.vue
│   ├── guestbook/         # 留言板
│   │   └── Index.vue
│   ├── auth/              # 认证页面
│   │   ├── Login.vue      # 登录
│   │   └── Register.vue   # 注册
│   └── admin/             # 后台管理
│       ├── Dashboard.vue  # 仪表盘
│       ├── ArticleManage.vue    # 文章管理
│       ├── ArticleEdit.vue      # 文章编辑
│       ├── CategoryManage.vue   # 分类管理
│       ├── TagManage.vue        # 标签管理
│       ├── CommentManage.vue    # 评论管理
│       └── Settings.vue         # 系统设置
├── App.vue                 # 根组件
└── main.ts                 # 入口文件
```

## 组件设计

### 核心组件

#### 1. Header 组件
**功能:** 顶部导航栏
**Props:**
- `transparent`: boolean - 是否透明背景
- `fixed`: boolean - 是否固定定位

**功能点:**
- 网站 Logo 和标题
- 主导航菜单（首页、分类、标签、关于、留言板）
- 搜索框
- 用户登录/注册入口
- 主题切换按钮
- 响应式菜单（移动端折叠）

#### 2. Sidebar 组件
**功能:** 侧边栏
**Props:**
- `position`: 'left' | 'right' - 位置

**功能点:**
- 博主信息卡片
- 热门文章列表
- 分类列表
- 标签云
- 友情链接
- 广告位

#### 3. ArticleCard 组件
**功能:** 文章卡片展示
**Props:**
- `article`: Article - 文章数据
- `layout`: 'card' | 'list' - 布局模式

**功能点:**
- 文章封面图
- 文章标题
- 文章摘要
- 发布时间
- 分类和标签
- 阅读量、点赞数、评论数

#### 4. MarkdownEditor 组件
**功能:** Markdown 编辑器
**Props:**
- `modelValue`: string - 内容
- `height`: number - 高度

**Events:**
- `update:modelValue` - 内容更新

**功能点:**
- 实时预览
- 工具栏（加粗、斜体、标题、列表、链接、图片等）
- 图片上传
- 全屏编辑

#### 5. CommentList 组件
**功能:** 评论列表
**Props:**
- `articleId`: string - 文章 ID
- `pageSize`: number - 每页数量

**功能点:**
- 评论列表展示
- 分页加载
- 评论时间格式化
- 用户头像和昵称

#### 6. ArticleToc 组件
**功能:** 文章目录导航
**Props:**
- `content`: string - 文章内容

**功能点:**
- 自动解析标题生成目录
- 点击跳转到对应位置
- 高亮当前阅读位置
- 固定定位跟随滚动

## 数据模型

### 文章 (Article)

```typescript
interface Article {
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
  category: Category;
  tags: Tag[];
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
```

### 用户 (User)

```typescript
interface User {
  id: string;
  username: string;
  email: string;
  password: string; // 加密存储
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
```

### 评论 (Comment)

```typescript
interface Comment {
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
  parentId?: string; // 父评论 ID（支持回复）
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}
```

### 分类 (Category)

```typescript
interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  articleCount: number;
  createdAt: Date;
}
```

### 标签 (Tag)

```typescript
interface Tag {
  id: string;
  name: string;
  slug: string;
  color?: string;
  articleCount: number;
  createdAt: Date;
}
```

### 友情链接 (FriendLink)

```typescript
interface FriendLink {
  id: string;
  name: string;
  url: string;
  logo?: string;
  description?: string;
  order: number;
  status: 'active' | 'inactive';
  createdAt: Date;
}
```

## API 接口设计

### 认证接口

```
POST   /api/auth/register      # 用户注册
POST   /api/auth/login         # 用户登录
POST   /api/auth/logout        # 用户登出
GET    /api/auth/profile       # 获取当前用户信息
PUT    /api/auth/profile       # 更新用户信息
```

### 文章接口

```
GET    /api/articles           # 获取文章列表（支持分页、筛选、搜索）
GET    /api/articles/:id       # 获取文章详情
POST   /api/articles           # 创建文章（需认证）
PUT    /api/articles/:id       # 更新文章（需认证）
DELETE /api/articles/:id       # 删除文章（需认证）
POST   /api/articles/:id/like  # 点赞文章
POST   /api/articles/:id/view  # 增加浏览量
```

### 分类接口

```
GET    /api/categories         # 获取所有分类
GET    /api/categories/:id     # 获取分类详情
POST   /api/categories         # 创建分类（需认证）
PUT    /api/categories/:id     # 更新分类（需认证）
DELETE /api/categories/:id     # 删除分类（需认证）
```

### 标签接口

```
GET    /api/tags               # 获取所有标签
GET    /api/tags/:id           # 获取标签详情
POST   /api/tags               # 创建标签（需认证）
PUT    /api/tags/:id           # 更新标签（需认证）
DELETE /api/tags/:id           # 删除标签（需认证）
```

### 评论接口

```
GET    /api/comments           # 获取评论列表（按文章筛选）
POST   /api/comments           # 发表评论
PUT    /api/comments/:id       # 更新评论状态（需认证）
DELETE /api/comments/:id       # 删除评论（需认证）
```

### 文件上传接口

```
POST   /api/upload/image       # 上传图片
POST   /api/upload/file        # 上传文件
```

## 路由设计

```typescript
const routes = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', name: 'Home', component: () => import('@/views/home/Index.vue') },
      { path: 'articles', name: 'ArticleList', component: () => import('@/views/article/List.vue') },
      { path: 'articles/:id', name: 'ArticleDetail', component: () => import('@/views/article/Detail.vue') },
      { path: 'categories', name: 'CategoryList', component: () => import('@/views/category/Index.vue') },
      { path: 'categories/:id', name: 'CategoryDetail', component: () => import('@/views/category/Detail.vue') },
      { path: 'tags', name: 'TagList', component: () => import('@/views/tag/Index.vue') },
      { path: 'tags/:id', name: 'TagDetail', component: () => import('@/views/tag/Detail.vue') },
      { path: 'about', name: 'About', component: () => import('@/views/about/Index.vue') },
      { path: 'guestbook', name: 'Guestbook', component: () => import('@/views/guestbook/Index.vue') },
    ]
  },
  {
    path: '/auth',
    component: BlankLayout,
    children: [
      { path: 'login', name: 'Login', component: () => import('@/views/auth/Login.vue') },
      { path: 'register', name: 'Register', component: () => import('@/views/auth/Register.vue') },
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: '', name: 'Dashboard', component: () => import('@/views/admin/Dashboard.vue') },
      { path: 'articles', name: 'AdminArticles', component: () => import('@/views/admin/ArticleManage.vue') },
      { path: 'articles/new', name: 'AdminArticleNew', component: () => import('@/views/admin/ArticleEdit.vue') },
      { path: 'articles/:id/edit', name: 'AdminArticleEdit', component: () => import('@/views/admin/ArticleEdit.vue') },
      { path: 'categories', name: 'AdminCategories', component: () => import('@/views/admin/CategoryManage.vue') },
      { path: 'tags', name: 'AdminTags', component: () => import('@/views/admin/TagManage.vue') },
      { path: 'comments', name: 'AdminComments', component: () => import('@/views/admin/CommentManage.vue') },
      { path: 'settings', name: 'AdminSettings', component: () => import('@/views/admin/Settings.vue') },
    ]
  }
];
```

## 状态管理设计

### User Store

```typescript
interface UserState {
  currentUser: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// Actions:
- login(credentials)
- register(userData)
- logout()
- fetchProfile()
- updateProfile(data)
```

### Article Store

```typescript
interface ArticleState {
  articles: Article[];
  currentArticle: Article | null;
  total: number;
  loading: boolean;
}

// Actions:
- fetchArticles(params)
- fetchArticleById(id)
- createArticle(data)
- updateArticle(id, data)
- deleteArticle(id)
- likeArticle(id)
```

### Theme Store

```typescript
interface ThemeState {
  mode: 'light' | 'dark';
  fontSize: 'small' | 'medium' | 'large';
}

// Actions:
- toggleTheme()
- setFontSize(size)
```

## 错误处理

### 前端错误处理策略

1. **API 请求错误**
   - 使用 Axios 拦截器统一处理
   - 401: 跳转到登录页
   - 403: 显示权限不足提示
   - 404: 显示资源不存在
   - 500: 显示服务器错误

2. **表单验证错误**
   - 使用 Ant Design Vue 的表单验证
   - 实时验证和提交验证结合
   - 显示友好的错误提示

3. **路由错误**
   - 404 页面处理
   - 权限验证失败重定向

### 错误处理组件

```typescript
// utils/request.ts
axios.interceptors.response.use(
  response => response.data,
  error => {
    const { status, data } = error.response;
    
    switch (status) {
      case 401:
        message.error('请先登录');
        router.push('/auth/login');
        break;
      case 403:
        message.error('权限不足');
        break;
      case 404:
        message.error('资源不存在');
        break;
      case 500:
        message.error('服务器错误，请稍后重试');
        break;
      default:
        message.error(data.message || '请求失败');
    }
    
    return Promise.reject(error);
  }
);
```

## 测试策略

### 单元测试
- 使用 Vitest 进行单元测试
- 测试工具函数（utils）
- 测试组合式函数（composables）
- 测试 Pinia stores

### 组件测试
- 使用 Vue Test Utils
- 测试关键组件的渲染和交互
- 测试组件的 props 和 events

### E2E 测试
- 使用 Playwright 或 Cypress
- 测试关键用户流程：
  - 用户注册和登录
  - 文章浏览和搜索
  - 评论发表
  - 后台文章管理

## 性能优化

### 1. 代码分割
- 路由懒加载
- 组件按需加载
- 第三方库按需引入

### 2. 图片优化
- 图片懒加载（Intersection Observer）
- 响应式图片（srcset）
- WebP 格式支持
- 图片压缩

### 3. 缓存策略
- HTTP 缓存（Cache-Control）
- Service Worker 缓存
- LocalStorage 缓存用户偏好

### 4. 打包优化
- Vite 构建优化
- Tree Shaking
- 代码压缩
- Gzip 压缩

### 5. 首屏优化
- 骨架屏
- 关键 CSS 内联
- 预加载关键资源

## SEO 优化

### 1. Meta 标签管理
- 使用 vue-meta 或 @vueuse/head
- 动态设置页面标题、描述、关键词
- Open Graph 标签支持

### 2. 语义化 HTML
- 使用正确的 HTML5 标签
- 合理的标题层级
- 结构化数据（JSON-LD）

### 3. SSR 考虑
- 可选：使用 Nuxt 3 实现 SSR
- 或使用预渲染（vite-plugin-ssr）

## 响应式设计

### 断点设计

```css
/* Tailwind CSS 默认断点 */
sm: 640px   /* 手机横屏 */
md: 768px   /* 平板 */
lg: 1024px  /* 小屏电脑 */
xl: 1280px  /* 桌面 */
2xl: 1536px /* 大屏 */
```

### 布局适配

**移动端 (< 768px):**
- 单列布局
- 折叠导航菜单
- 隐藏侧边栏（可通过按钮展开）
- 简化文章卡片

**平板 (768px - 1024px):**
- 两列布局
- 完整导航菜单
- 可选侧边栏

**桌面 (> 1024px):**
- 三列布局（内容 + 左右侧边栏）
- 完整功能展示
- 固定侧边栏

## 主题设计

### 颜色方案

**浅色主题:**
```css
--bg-primary: #ffffff
--bg-secondary: #f5f5f5
--text-primary: #333333
--text-secondary: #666666
--border-color: #e0e0e0
--primary-color: #1890ff
```

**深色主题:**
```css
--bg-primary: #1a1a1a
--bg-secondary: #2a2a2a
--text-primary: #e0e0e0
--text-secondary: #a0a0a0
--border-color: #404040
--primary-color: #40a9ff
```

### 字体设置

```css
--font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
--font-size-small: 14px;
--font-size-medium: 16px;
--font-size-large: 18px;
```

## 安全考虑

1. **XSS 防护**
   - 用户输入内容转义
   - Content Security Policy

2. **CSRF 防护**
   - CSRF Token
   - SameSite Cookie

3. **认证安全**
   - JWT Token 存储在 HttpOnly Cookie
   - Token 过期和刷新机制
   - 密码加密（bcrypt）

4. **文件上传安全**
   - 文件类型验证
   - 文件大小限制
   - 文件名处理

## 部署方案

### 前端部署
- 构建静态文件：`npm run build`
- 部署到 Nginx / Vercel / Netlify
- 配置 HTTPS
- 配置 CDN 加速

### 后端部署
- 使用 PM2 管理 Node.js 进程
- 配置反向代理（Nginx）
- 数据库备份策略
- 日志管理

### CI/CD
- GitHub Actions / GitLab CI
- 自动化测试
- 自动化部署
