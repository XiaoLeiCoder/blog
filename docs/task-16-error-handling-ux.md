# Task 16: 错误处理和用户体验优化

## 概述

本任务实现了全局错误处理机制和用户体验优化功能，包括统一的错误处理、404页面和加载状态管理。

## 实现内容

### 16.1 全局错误处理

#### 创建的文件
- `src/utils/errorHandler.ts` - 全局错误处理工具

#### 功能特性
1. **错误类型分类**
   - 网络错误 (NETWORK)
   - 认证错误 (AUTH)
   - 权限错误 (PERMISSION)
   - 资源不存在 (NOT_FOUND)
   - 服务器错误 (SERVER)
   - 验证错误 (VALIDATION)
   - 未知错误 (UNKNOWN)

2. **Axios 错误处理**
   - 自动解析 HTTP 状态码
   - 统一的错误消息提示
   - 可配置的错误处理行为
   - 自动处理认证失败（清除 token 并跳转登录）

3. **Vue 全局错误处理**
   - Vue errorHandler 集成
   - 未捕获的 Promise 错误处理
   - 全局错误事件监听

4. **错误处理配置**
   ```typescript
   {
     showMessage: true,        // 显示错误消息
     showNotification: false,  // 显示通知
     logError: true,          // 记录错误日志
     redirectOnAuth: true     // 认证错误时重定向
   }
   ```

#### 集成位置
- `src/utils/request.ts` - Axios 拦截器使用错误处理器
- `src/main.ts` - 配置 Vue 全局错误处理和错误监听器

### 16.2 404 页面

#### 更新的文件
- `src/views/NotFound.vue` - 增强的 404 页面

#### 功能特性
1. **视觉设计**
   - 大号 404 错误码
   - 浮动动画图标
   - 友好的错误提示

2. **导航功能**
   - 返回首页按钮
   - 返回上一页按钮
   - 显示当前访问路径
   - 快速导航链接（首页、文章、分类、标签、关于）

3. **响应式设计**
   - 移动端优化布局
   - 深色模式支持

#### 路由配置
已在 `src/router/index.ts` 中配置通配符路由：
```typescript
{
  path: '/:pathMatch(.*)*',
  name: 'NotFound',
  component: () => import('@/views/NotFound.vue'),
  meta: { title: '页面未找到' },
}
```

### 16.3 加载状态

#### 创建的文件

**骨架屏组件**
- `src/components/common/ArticleSkeleton.vue` - 文章骨架屏
- `src/components/common/CardSkeleton.vue` - 卡片骨架屏
- `src/components/common/ListSkeleton.vue` - 列表骨架屏
- `src/components/common/PageSkeleton.vue` - 页面骨架屏

**工具函数**
- `src/composables/useLoading.ts` - 加载状态管理 Composable
- `src/utils/loadingBar.ts` - 全局加载进度条工具

#### 功能特性

1. **骨架屏组件**
   - 可配置的骨架屏样式
   - 支持图片、标题、段落等元素
   - 平滑的加载动画
   - 深色模式支持

2. **加载状态管理**
   ```typescript
   // 单个加载状态
   const { loading, startLoading, stopLoading, withLoading } = useLoading();
   
   // 多个加载状态
   const { loadingStates, setLoading, isLoading, withLoading } = useMultipleLoading();
   ```

3. **全局加载进度条**
   - 自定义实现（无需外部依赖）
   - 自动进度增长
   - 平滑的动画效果
   - 主题色适配
   - 路由切换时自动显示

4. **路由加载集成**
   - 在 `src/router/guards.ts` 中集成
   - 路由切换时自动显示进度条
   - 路由错误时自动停止进度条

#### 使用示例

**骨架屏使用**
```vue
<template>
  <!-- 加载状态 -->
  <div v-if="loading" class="articles-grid">
    <card-skeleton v-for="i in 12" :key="i" :rows="3" />
  </div>
  
  <!-- 实际内容 -->
  <div v-else class="articles-grid">
    <article-card v-for="article in articles" :key="article.id" :article="article" />
  </div>
</template>
```

**加载状态管理**
```typescript
const { loading, withLoading } = useLoading();

const loadData = async () => {
  await withLoading(async () => {
    // 异步操作
    await fetchArticles();
  });
};
```

**全局进度条**
```typescript
import { startLoading, stopLoading, withLoadingBar } from '@/utils/loadingBar';

// 手动控制
startLoading();
// ... 异步操作
stopLoading();

// 自动包装
await withLoadingBar(async () => {
  // 异步操作
});
```

## 样式更新

在 `src/style.css` 中添加了：
1. 自定义加载进度条样式
2. 骨架屏加载动画
3. 深色模式支持

## 用户体验改进

1. **错误处理**
   - 统一的错误提示样式
   - 友好的错误消息
   - 自动处理常见错误场景

2. **加载反馈**
   - 路由切换时的进度条
   - 数据加载时的骨架屏
   - 平滑的过渡动画

3. **404 页面**
   - 清晰的错误提示
   - 便捷的导航选项
   - 美观的视觉设计

## 测试建议

1. **错误处理测试**
   - 测试各种 HTTP 错误状态码
   - 测试网络断开情况
   - 测试认证失败场景

2. **加载状态测试**
   - 测试路由切换时的进度条
   - 测试数据加载时的骨架屏
   - 测试慢速网络下的体验

3. **404 页面测试**
   - 访问不存在的路由
   - 测试导航链接功能
   - 测试响应式布局

## 注意事项

1. 加载进度条使用自定义实现，无需安装 nprogress 依赖
2. 骨架屏组件可根据实际需求自定义样式
3. 错误处理器可通过配置对象自定义行为
4. 所有组件都支持深色模式
