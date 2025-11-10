# 性能优化使用指南

本文档介绍博客系统中实现的性能优化功能及其使用方法。

## 1. 图片懒加载

### 使用指令方式

最简单的使用方式是通过 `v-lazy` 指令：

```vue
<template>
  <!-- 基础用法 -->
  <img v-lazy="imageUrl" alt="描述" />

  <!-- 自定义加载和错误图片 -->
  <img 
    v-lazy="{ 
      src: imageUrl, 
      loading: loadingImageUrl, 
      error: errorImageUrl 
    }" 
    alt="描述" 
  />
</template>

<script setup lang="ts">
const imageUrl = ref('https://example.com/image.jpg');
</script>
```

### 使用 Composable 方式

对于需要更多控制的场景，可以使用 `useLazyLoad` composable：

```vue
<template>
  <div>
    <img ref="imageRef" :src="currentSrc" alt="描述" />
    <div v-if="isLoading">加载中...</div>
    <div v-if="hasError">加载失败</div>
  </div>
</template>

<script setup lang="ts">
import { useLazyLoad } from '@/composables/useLazyLoad';

const imageRef = ref<HTMLElement | null>(null);
const imageUrl = ref('https://example.com/image.jpg');

const { currentSrc, isLoading, hasError } = useLazyLoad(
  imageRef,
  imageUrl,
  {
    rootMargin: '200px', // 提前 200px 开始加载
    threshold: 0.01,
  }
);
</script>
```

### 特性

- 使用 Intersection Observer API 实现高性能监听
- 支持自定义加载占位图和错误图片
- 自动淡入动画效果
- 提前加载（默认提前 100px）
- 自动清理观察器

## 2. 代码分割

### 路由懒加载

路由已配置为懒加载模式，所有页面组件都会按需加载：

```typescript
// 自动实现，无需额外配置
const routes = [
  {
    path: '/articles/:id',
    component: () => import('@/views/article/Detail.vue'),
  },
];
```

### 组件懒加载

对于大型组件，可以使用异步组件工具：

```vue
<script setup lang="ts">
import { createAsyncComponent } from '@/utils/asyncComponent';

// 创建异步组件
const HeavyComponent = createAsyncComponent({
  loader: () => import('@/components/HeavyComponent.vue'),
  delay: 200,
  timeout: 30000,
  showLoading: true,
});
</script>

<template>
  <HeavyComponent />
</template>
```

### 组件预加载

对于可能需要的组件，可以提前预加载：

```typescript
import { preloadComponent, preloadComponents } from '@/utils/asyncComponent';

// 预加载单个组件
preloadComponent(() => import('@/components/ArticleEditor.vue'));

// 批量预加载
preloadComponents([
  () => import('@/components/CommentList.vue'),
  () => import('@/components/ArticleToc.vue'),
]);
```

### Vite 构建优化

已配置的优化项：

- **代码分割**: 自动将 Vue、Ant Design Vue、工具库分离
- **CSS 代码分割**: 每个路由的 CSS 独立打包
- **资源分类**: 图片、字体、CSS 按类型分目录存放
- **Tree Shaking**: 自动移除未使用的代码
- **压缩**: 使用 Terser 压缩，移除 console 和 debugger

## 3. 缓存策略

### LocalStorage 缓存

使用 `CacheManager` 类进行数据缓存：

```typescript
import { cache } from '@/utils/cache';

// 设置缓存（默认 5 分钟）
cache.set('user_info', userData);

// 设置缓存（自定义过期时间）
cache.set('articles', articles, { ttl: 10 * 60 * 1000 }); // 10 分钟

// 获取缓存
const userData = cache.get('user_info');

// 检查缓存是否存在
if (cache.has('user_info')) {
  // ...
}

// 删除缓存
cache.remove('user_info');

// 清空所有缓存
cache.clear();

// 清理过期缓存
cache.clearExpired();
```

### Session 缓存

对于仅在当前会话有效的数据：

```typescript
import { sessionCache } from '@/utils/cache';

sessionCache.set('temp_data', data);
const tempData = sessionCache.get('temp_data');
```

### 内存缓存

对于运行时的临时数据，使用内存缓存更高效：

```typescript
import { memoryCache } from '@/utils/cache';

// 设置内存缓存
memoryCache.set('runtime_data', data, 60 * 1000); // 1 分钟

// 获取内存缓存
const data = memoryCache.get('runtime_data');
```

### 使用 Composable 进行缓存

```vue
<script setup lang="ts">
import { useCache } from '@/composables/useCache';

const { data, loading, error, load, refresh, clear } = useCache(
  'article_list',
  async () => {
    // 数据获取函数
    return await fetchArticles();
  },
  {
    ttl: 5 * 60 * 1000, // 5 分钟
    useMemory: false, // 使用 localStorage
  }
);

// 加载数据
onMounted(() => {
  load();
});

// 刷新数据
const handleRefresh = () => {
  refresh();
};
</script>
```

### 请求去重

使用 `useCachedRequest` 防止重复请求：

```typescript
import { useCachedRequest } from '@/composables/useCache';

const { data, loading, execute } = useCachedRequest(
  'article_detail_123',
  () => fetchArticleDetail(123),
  { ttl: 10 * 60 * 1000 }
);

// 执行请求（如果缓存存在则直接返回）
await execute();

// 强制刷新
await execute(true);
```

### HTTP 请求缓存

在 API 请求中启用缓存：

```typescript
import { get } from '@/utils/request';

// 启用缓存的 GET 请求
const response = await get('/api/articles', 
  { page: 1 },
  { 
    cache: true, 
    cacheTTL: 5 * 60 * 1000 // 5 分钟
  }
);
```

### HTTP 缓存头

静态资源已配置合适的缓存策略：

- **HTML 文件**: 不缓存（no-cache）
- **带 hash 的资源**: 永久缓存（1年）
- **JS/CSS 文件**: 长期缓存（1周）
- **图片文件**: 中期缓存（1天）
- **字体文件**: 长期缓存（1周）
- **API 请求**: 不缓存

## 性能监控

### 查看缓存信息

```typescript
import { cache } from '@/utils/cache';

// 获取缓存详细信息
const info = cache.getInfo('article_list');
console.log('创建时间:', new Date(info.createTime));
console.log('过期时间:', new Date(info.expireTime));
console.log('TTL:', info.ttl);
```

### 缓存大小

```typescript
import { memoryCache } from '@/utils/cache';

console.log('内存缓存数量:', memoryCache.size);
```

## 最佳实践

### 1. 图片优化

- 使用 `v-lazy` 指令延迟加载非首屏图片
- 为图片设置合适的尺寸和格式（推荐 WebP）
- 使用 CDN 加速图片加载

### 2. 代码分割

- 路由级别的代码分割（已自动实现）
- 大型组件使用异步加载
- 第三方库按需引入

### 3. 缓存策略

- API 响应数据使用内存缓存（短期）
- 用户偏好设置使用 localStorage（长期）
- 临时数据使用 sessionStorage（会话级）
- 合理设置 TTL，避免缓存过期或过时

### 4. 性能监控

- 使用浏览器 DevTools 的 Performance 面板
- 监控 Lighthouse 评分
- 关注 FCP、LCP、TTI 等指标

## 注意事项

1. **缓存更新**: 当数据更新后，记得清除相关缓存
2. **缓存大小**: 注意 localStorage 的 5MB 限制
3. **隐私数据**: 敏感数据不要缓存到 localStorage
4. **版本控制**: 应用更新时清除旧版本缓存

## 示例：完整的文章列表页面

```vue
<template>
  <div class="article-list">
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="error" class="error">{{ error.message }}</div>
    <div v-else>
      <article-card
        v-for="article in data"
        :key="article.id"
        :article="article"
      >
        <img v-lazy="article.coverImage" :alt="article.title" />
      </article-card>
    </div>
    <button @click="refresh">刷新</button>
  </div>
</template>

<script setup lang="ts">
import { useCachedRequest } from '@/composables/useCache';
import { fetchArticles } from '@/api/article';

const { data, loading, error, execute, refresh } = useCachedRequest(
  'article_list',
  fetchArticles,
  { 
    ttl: 5 * 60 * 1000, // 5 分钟缓存
    useMemory: true, // 使用内存缓存
  }
);

onMounted(() => {
  execute();
});
</script>
```

这样就实现了一个具有图片懒加载、数据缓存、请求去重的高性能文章列表页面。
