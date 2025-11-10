# 项目目录结构说明

本文档说明了博客网站前端项目的目录结构和组织方式。

## 目录结构

```
src/
├── api/                    # API 接口封装
│   ├── article.ts         # 文章相关 API
│   ├── auth.ts            # 认证相关 API
│   ├── comment.ts         # 评论相关 API
│   ├── category.ts        # 分类相关 API
│   ├── tag.ts             # 标签相关 API
│   └── index.ts           # API 统一导出
│
├── assets/                 # 静态资源
│   ├── images/            # 图片资源
│   └── styles/            # 全局样式
│       ├── global.css     # 全局样式
│       └── variables.css  # CSS 变量定义
│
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
│
├── composables/            # 组合式函数
│   ├── useTheme.ts        # 主题切换
│   ├── useFontSize.ts     # 字体大小
│   ├── useAuth.ts         # 认证逻辑
│   ├── usePagination.ts   # 分页逻辑
│   └── index.ts           # Composables 统一导出
│
├── layouts/                # 布局组件
│   ├── DefaultLayout.vue  # 默认布局
│   ├── AdminLayout.vue    # 后台布局
│   └── BlankLayout.vue    # 空白布局
│
├── router/                 # 路由配置
│   ├── index.ts           # 路由主文件
│   └── guards.ts          # 路由守卫
│
├── stores/                 # Pinia 状态管理
│   ├── user.ts            # 用户状态
│   ├── article.ts         # 文章状态
│   ├── theme.ts           # 主题状态
│   └── index.ts           # Store 统一导出
│
├── types/                  # TypeScript 类型定义
│   ├── article.ts         # 文章类型
│   ├── user.ts            # 用户类型
│   ├── comment.ts         # 评论类型
│   ├── category.ts        # 分类类型
│   ├── tag.ts             # 标签类型
│   ├── friendLink.ts      # 友情链接类型
│   ├── common.ts          # 通用类型
│   └── index.ts           # 类型统一导出
│
├── utils/                  # 工具函数
│   ├── request.ts         # Axios 封装
│   ├── storage.ts         # 本地存储
│   ├── format.ts          # 格式化工具
│   ├── validate.ts        # 验证工具
│   └── index.ts           # 工具函数统一导出
│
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
│       ├── Dashboard.vue        # 仪表盘
│       ├── ArticleManage.vue    # 文章管理
│       ├── ArticleEdit.vue      # 文章编辑
│       ├── CategoryManage.vue   # 分类管理
│       ├── TagManage.vue        # 标签管理
│       ├── CommentManage.vue    # 评论管理
│       └── Settings.vue         # 系统设置
│
├── App.vue                 # 根组件
└── main.ts                 # 入口文件
```

## 配置说明

### TypeScript 配置
- 已配置路径别名 `@` 指向 `src` 目录
- 已包含自动生成的类型定义文件（auto-imports.d.ts, components.d.ts）

### Vite 配置
- 已配置 Vue 3 支持
- 已配置 Tailwind CSS
- 已配置自动导入（Vue、Vue Router、Pinia）
- 已配置组件自动导入（Ant Design Vue）
- 已配置路径别名

### 自动导入
以下内容会自动导入，无需手动 import：
- Vue 核心 API（ref, reactive, computed 等）
- Vue Router API（useRouter, useRoute 等）
- Pinia API（defineStore, storeToRefs 等）
- Composables（src/composables 目录下的函数）
- Stores（src/stores 目录下的 store）
- Utils（src/utils 目录下的工具函数）
- Ant Design Vue 组件

## 下一步

基础设施已搭建完成，可以开始实现具体功能：
1. 实现工具函数和类型定义
2. 实现状态管理
3. 实现 API 接口封装
4. 开发公共组件
5. 开发页面
