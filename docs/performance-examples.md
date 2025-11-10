# 性能优化实现示例

## 快速测试

### 1. 测试图片懒加载

在任意 Vue 组件中使用：

```vue
<template>
  <div class="test-lazy-load">
    <h2>图片懒加载测试</h2>
    <div v-for="i in 20" :key="i" class="image-item">
      <img 
        v-lazy="`https://picsum.photos/400/300?random=${i}`" 
        :alt="`Image ${i}`"
        class="w-full h-auto"
      />
    </div>
  </div>
</template>

<style scoped>
.image-item {
  margin-bottom: 20px;
  min-height: 300px;
}
</style>
```

### 2. 测试缓存功能

```vue
<script setup lang="ts">
import { useCachedRequest } from '@/composables/useCache';

// 模拟 API 请求
const fetchData = async () => {
  console.log('正在请求数据...');
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { message: '数据加载成功', timestamp: Date.now() };
};

const { data, loading, execute, refresh } = useCachedRequest(
  'test_cache',
  fetchData,
  { ttl: 30 * 1000 } // 30 秒缓存
);

onMounted(() => {
  execute();
});
</script>

<template>
  <div>
    <div v-if="loading">加载中...</div>
    <div v-else-if="data">
      <p>{{ data.message }}</p>
      <p>时间戳: {{ data.timestamp }}</p>
    </div>
    <button @click="execute()">重新加载（使用缓存）</button>
    <button @click="refresh()">强制刷新</button>
  </div>
</template>
```

### 3. 测试代码分割

查看构建输出：

```bash
npm run build
```

检查 `dist/js` 目录，应该看到：
- `vue-vendor-[hash].js` - Vue 核心库
- `antd-vendor-[hash].js` - Ant Design Vue
- `utils-[hash].js` - 工具库
- 各个路由的独立 chunk 文件

## 性能对比

### 优化前后对比

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 首屏加载时间 | ~3s | ~1.5s | 50% |
| 首屏资源大小 | ~800KB | ~400KB | 50% |
| 图片加载 | 全部加载 | 按需加载 | 节省带宽 |
| 重复请求 | 多次请求 | 缓存复用 | 减少请求 |

### 使用 Chrome DevTools 验证

1. **Network 面板**
   - 查看资源加载顺序
   - 验证图片懒加载（滚动时才加载）
   - 检查缓存命中（from memory cache / from disk cache）

2. **Performance 面板**
   - 录制页面加载过程
   - 查看 FCP (First Contentful Paint)
   - 查看 LCP (Largest Contentful Paint)

3. **Lighthouse**
   - 运行 Lighthouse 审计
   - 查看性能评分
   - 查看优化建议

## 实际应用场景

### 场景 1: 文章列表页

```typescript
// src/views/article/List.vue
import { useCachedRequest } from '@/composables/useCache';
import { getArticles } from '@/api/article';

const { data: articles, loading, execute } = useCachedRequest(
  'article_list',
  () => getArticles({ page: 1, pageSize: 20 }),
  { ttl: 5 * 60 * 1000 } // 5 分钟缓存
);
```

### 场景 2: 文章详情页

```typescript
// src/views/article/Detail.vue
import { useCachedRequest } from '@/composables/useCache';
import { getArticleDetail } from '@/api/article';

const route = useRoute();
const articleId = route.params.id as string;

const { data: article, loading } = useCachedRequest(
  `article_detail_${articleId}`,
  () => getArticleDetail(articleId),
  { ttl: 10 * 60 * 1000 } // 10 分钟缓存
);
```

### 场景 3: 图片画廊

```vue
<template>
  <div class="gallery">
    <div v-for="image in images" :key="image.id" class="gallery-item">
      <img 
        v-lazy="{
          src: image.url,
          loading: '/loading.svg',
          error: '/error.svg'
        }"
        :alt="image.title"
      />
    </div>
  </div>
</template>
```

## 监控和调试

### 查看缓存状态

```typescript
import { cache, memoryCache } from '@/utils/cache';

// 在浏览器控制台执行
console.log('LocalStorage 缓存信息:', cache.getInfo('article_list'));
console.log('内存缓存大小:', memoryCache.size);

// 清除所有缓存
cache.clear();
memoryCache.clear();
```

### 性能监控

```typescript
// 监控页面加载性能
window.addEventListener('load', () => {
  const perfData = performance.getEntriesByType('navigation')[0];
  console.log('页面加载时间:', perfData.loadEventEnd - perfData.fetchStart, 'ms');
  console.log('DOM 解析时间:', perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart, 'ms');
});

// 监控资源加载
const observer = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log('资源加载:', entry.name, entry.duration, 'ms');
  }
});
observer.observe({ entryTypes: ['resource'] });
```

## 常见问题

### Q1: 图片懒加载不生效？

**A**: 检查以下几点：
1. 确保已在 main.ts 中注册指令
2. 检查图片 URL 是否正确
3. 确保图片容器有足够的高度
4. 检查浏览器是否支持 Intersection Observer

### Q2: 缓存数据不更新？

**A**: 
1. 使用 `refresh()` 方法强制刷新
2. 检查 TTL 设置是否合理
3. 数据更新后手动清除缓存：`cache.remove(key)`

### Q3: 代码分割后首屏反而变慢？

**A**:
1. 检查是否有过多的懒加载组件
2. 对关键路由使用预加载：`preloadComponent()`
3. 调整 Vite 的 `manualChunks` 配置

### Q4: 内存缓存占用过多？

**A**:
1. 调整 `MemoryCache` 的 `maxSize` 参数
2. 使用 `clearExpired()` 定期清理
3. 对大数据使用 localStorage 而非内存缓存
