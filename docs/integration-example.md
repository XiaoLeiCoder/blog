# 性能优化集成示例

本文档展示如何在实际页面中综合使用所有性能优化功能。

## 完整的文章列表页面示例

```vue
<template>
  <div class="article-list-page">
    <!-- 头部 -->
    <header-component />

    <!-- 主内容区 -->
    <main class="container mx-auto px-4 py-8">
      <div class="flex flex-col lg:flex-row gap-8">
        <!-- 文章列表 -->
        <div class="flex-1">
          <h1 class="text-3xl font-bold mb-6">文章列表</h1>

          <!-- 加载状态 -->
          <loading-component v-if="loading" />

          <!-- 错误状态 -->
          <div v-else-if="error" class="text-red-500">
            {{ error.message }}
            <button @click="refresh" class="ml-4 text-blue-500">重试</button>
          </div>

          <!-- 文章列表 -->
          <div v-else class="space-y-6">
            <article-card
              v-for="article in articles"
              :key="article.id"
              :article="article"
              class="article-item"
            >
              <!-- 使用图片懒加载 -->
              <template #cover>
                <img
                  v-lazy="{
                    src: article.coverImage,
                    loading: '/images/loading.svg',
                    error: '/images/error.svg'
                  }"
                  :alt="article.title"
                  class="w-full h-48 object-cover rounded-lg"
                />
              </template>
            </article-card>

            <!-- 分页 -->
            <a-pagination
              v-model:current="currentPage"
              :total="total"
              :page-size="pageSize"
              @change="handlePageChange"
              class="mt-8 text-center"
            />
          </div>
        </div>

        <!-- 侧边栏 -->
        <aside class="w-full lg:w-80">
          <sidebar-component />
        </aside>
      </div>
    </main>

    <!-- 底部 -->
    <footer-component />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useCachedRequest } from '@/composables/useCache';
import { getArticles } from '@/api/article';
import type { Article, PaginationParams } from '@/types';

// 分页参数
const currentPage = ref(1);
const pageSize = ref(10);

// 计算缓存键（包含分页参数）
const cacheKey = computed(() => `articles_page_${currentPage.value}_size_${pageSize.value}`);

// 使用缓存请求
const {
  data: response,
  loading,
  error,
  execute,
  refresh,
} = useCachedRequest(
  cacheKey.value,
  () => getArticles({
    page: currentPage.value,
    pageSize: pageSize.value,
  }),
  {
    ttl: 5 * 60 * 1000, // 5 分钟缓存
    useMemory: true, // 使用内存缓存以获得更快的访问速度
  }
);

// 文章列表和总数
const articles = computed(() => response.value?.data || []);
const total = computed(() => response.value?.total || 0);

// 页面变化时重新加载
const handlePageChange = (page: number) => {
  currentPage.value = page;
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 监听缓存键变化，自动加载数据
watch(cacheKey, () => {
  execute();
}, { immediate: true });

// 预加载下一页（提升用户体验）
watch(currentPage, (newPage) => {
  if (newPage < Math.ceil(total.value / pageSize.value)) {
    const nextPageKey = `articles_page_${newPage + 1}_size_${pageSize.value}`;
    // 使用 requestIdleCallback 在浏览器空闲时预加载
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        getArticles({
          page: newPage + 1,
          pageSize: pageSize.value,
        }).catch(() => {
          // 忽略预加载错误
        });
      });
    }
  }
});
</script>

<style scoped>
.article-item {
  transition: transform 0.2s ease-in-out;
}

.article-item:hover {
  transform: translateY(-4px);
}
</style>
```

## 完整的文章详情页面示例

```vue
<template>
  <div class="article-detail-page">
    <header-component />

    <main class="container mx-auto px-4 py-8">
      <loading-component v-if="loading" />

      <div v-else-if="error" class="text-center py-20">
        <p class="text-red-500 mb-4">{{ error.message }}</p>
        <button @click="refresh" class="btn-primary">重新加载</button>
      </div>

      <div v-else-if="article" class="flex flex-col lg:flex-row gap-8">
        <!-- 文章内容 -->
        <article class="flex-1">
          <!-- 封面图 -->
          <div v-if="article.coverImage" class="mb-8">
            <img
              v-lazy="article.coverImage"
              :alt="article.title"
              class="w-full h-96 object-cover rounded-lg"
            />
          </div>

          <!-- 文章标题 -->
          <h1 class="text-4xl font-bold mb-4">{{ article.title }}</h1>

          <!-- 文章元信息 -->
          <div class="flex items-center gap-4 text-gray-600 mb-8">
            <span>{{ formatDate(article.createdAt) }}</span>
            <span>阅读 {{ article.viewCount }}</span>
            <span>点赞 {{ article.likeCount }}</span>
            <span>评论 {{ article.commentCount }}</span>
          </div>

          <!-- 文章内容 -->
          <div class="prose max-w-none" v-html="renderedContent"></div>

          <!-- 文章标签 -->
          <div class="mt-8 flex flex-wrap gap-2">
            <a-tag
              v-for="tag in article.tags"
              :key="tag.id"
              :color="tag.color"
            >
              {{ tag.name }}
            </a-tag>
          </div>

          <!-- 评论区 -->
          <div class="mt-12">
            <h2 class="text-2xl font-bold mb-6">评论</h2>
            <comment-list :article-id="article.id" />
          </div>
        </article>

        <!-- 侧边栏 -->
        <aside class="w-full lg:w-80">
          <!-- 文章目录 -->
          <article-toc :content="article.content" class="sticky top-4" />
        </aside>
      </div>
    </main>

    <footer-component />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useCachedRequest } from '@/composables/useCache';
import { getArticleDetail } from '@/api/article';
import { formatDate } from '@/utils/format';
import { marked } from 'marked';

const route = useRoute();
const articleId = route.params.id as string;

// 使用缓存加载文章详情
const {
  data: article,
  loading,
  error,
  refresh,
} = useCachedRequest(
  `article_detail_${articleId}`,
  () => getArticleDetail(articleId),
  {
    ttl: 10 * 60 * 1000, // 10 分钟缓存
    useMemory: false, // 使用 localStorage 以便跨页面共享
  }
);

// 渲染 Markdown 内容
const renderedContent = computed(() => {
  if (!article.value?.content) return '';
  return marked(article.value.content);
});

// 增加浏览量（仅首次访问）
onMounted(() => {
  if (article.value) {
    incrementViewCount(articleId);
  }
});
</script>
```

## 后台管理页面示例（带预加载）

```vue
<template>
  <admin-layout>
    <div class="admin-articles">
      <div class="mb-6 flex justify-between items-center">
        <h1 class="text-2xl font-bold">文章管理</h1>
        <a-button type="primary" @click="handleCreate">
          新建文章
        </a-button>
      </div>

      <!-- 文章列表 -->
      <a-table
        :columns="columns"
        :data-source="articles"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'cover'">
            <img
              v-lazy="record.coverImage"
              :alt="record.title"
              class="w-20 h-12 object-cover rounded"
            />
          </template>
          <template v-else-if="column.key === 'actions'">
            <a-space>
              <a-button size="small" @click="handleEdit(record)">
                编辑
              </a-button>
              <a-button size="small" danger @click="handleDelete(record)">
                删除
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>
  </admin-layout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useCachedRequest } from '@/composables/useCache';
import { preloadComponent } from '@/utils/asyncComponent';
import { getArticles, deleteArticle } from '@/api/article';

const router = useRouter();

// 预加载文章编辑页面组件
preloadComponent(() => import('@/views/admin/ArticleEdit.vue'));

const currentPage = ref(1);
const pageSize = ref(10);

const {
  data: response,
  loading,
  execute,
  clear,
} = useCachedRequest(
  computed(() => `admin_articles_${currentPage.value}`),
  () => getArticles({
    page: currentPage.value,
    pageSize: pageSize.value,
  }),
  {
    ttl: 2 * 60 * 1000, // 2 分钟缓存（后台数据更新频繁）
    useMemory: true,
  }
);

const articles = computed(() => response.value?.data || []);
const total = computed(() => response.value?.total || 0);

const pagination = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: total.value,
}));

const columns = [
  { title: '封面', key: 'cover', width: 100 },
  { title: '标题', dataIndex: 'title', key: 'title' },
  { title: '分类', dataIndex: 'category', key: 'category' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
  { title: '操作', key: 'actions', width: 150 },
];

const handleTableChange = (pagination: any) => {
  currentPage.value = pagination.current;
  execute();
};

const handleCreate = () => {
  router.push('/admin/articles/new');
};

const handleEdit = (record: any) => {
  router.push(`/admin/articles/${record.id}/edit`);
};

const handleDelete = async (record: any) => {
  try {
    await deleteArticle(record.id);
    // 删除成功后清除缓存并重新加载
    clear();
    execute();
  } catch (error) {
    console.error('删除失败:', error);
  }
};

// 初始加载
onMounted(() => {
  execute();
});
</script>
```

## API 层集成示例

```typescript
// src/api/article.ts
import { get, post, put, del } from '@/utils/request';
import type { Article, PaginationParams, ApiResponse } from '@/types';

/**
 * 获取文章列表（带缓存）
 */
export function getArticles(params: PaginationParams) {
  return get<Article[]>('/articles', params, {
    cache: true, // 启用缓存
    cacheTTL: 5 * 60 * 1000, // 5 分钟
  });
}

/**
 * 获取文章详情（带缓存）
 */
export function getArticleDetail(id: string) {
  return get<Article>(`/articles/${id}`, undefined, {
    cache: true,
    cacheTTL: 10 * 60 * 1000, // 10 分钟
    cacheKey: `article_${id}`, // 自定义缓存键
  });
}

/**
 * 创建文章（不缓存）
 */
export function createArticle(data: Partial<Article>) {
  return post<Article>('/articles', data);
}

/**
 * 更新文章（不缓存）
 */
export function updateArticle(id: string, data: Partial<Article>) {
  return put<Article>(`/articles/${id}`, data);
}

/**
 * 删除文章（不缓存）
 */
export function deleteArticle(id: string) {
  return del(`/articles/${id}`);
}
```

## 全局配置示例

```typescript
// src/config/performance.ts

/**
 * 性能优化配置
 */
export const performanceConfig = {
  // 图片懒加载配置
  lazyLoad: {
    rootMargin: '100px',
    threshold: 0.01,
    placeholder: '/images/placeholder.svg',
    errorImage: '/images/error.svg',
  },

  // 缓存配置
  cache: {
    // 默认 TTL（毫秒）
    defaultTTL: 5 * 60 * 1000,
    
    // 不同类型数据的 TTL
    ttl: {
      articles: 5 * 60 * 1000, // 5 分钟
      articleDetail: 10 * 60 * 1000, // 10 分钟
      categories: 30 * 60 * 1000, // 30 分钟
      tags: 30 * 60 * 1000, // 30 分钟
      userProfile: 60 * 60 * 1000, // 1 小时
    },

    // 内存缓存最大容量
    memoryMaxSize: 100,
  },

  // 预加载配置
  preload: {
    // 是否启用预加载
    enabled: true,
    
    // 预加载的路由
    routes: [
      '/articles',
      '/categories',
      '/tags',
    ],
    
    // 预加载的组件
    components: [
      () => import('@/components/article/ArticleCard.vue'),
      () => import('@/components/comment/CommentList.vue'),
    ],
  },
};
```

## 性能监控集成

```typescript
// src/utils/performance.ts

/**
 * 性能监控工具
 */
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;

  private constructor() {
    this.init();
  }

  static getInstance() {
    if (!this.instance) {
      this.instance = new PerformanceMonitor();
    }
    return this.instance;
  }

  private init() {
    // 监控页面加载性能
    window.addEventListener('load', () => {
      this.reportPageLoad();
    });

    // 监控资源加载
    this.observeResources();

    // 监控长任务
    this.observeLongTasks();
  }

  private reportPageLoad() {
    const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    const metrics = {
      // DNS 查询时间
      dns: perfData.domainLookupEnd - perfData.domainLookupStart,
      // TCP 连接时间
      tcp: perfData.connectEnd - perfData.connectStart,
      // 请求时间
      request: perfData.responseStart - perfData.requestStart,
      // 响应时间
      response: perfData.responseEnd - perfData.responseStart,
      // DOM 解析时间
      domParse: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
      // 页面加载时间
      load: perfData.loadEventEnd - perfData.fetchStart,
    };

    console.log('页面性能指标:', metrics);
    
    // 可以上报到监控服务
    // this.report('page_load', metrics);
  }

  private observeResources() {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.duration > 1000) {
          console.warn('慢资源:', entry.name, entry.duration, 'ms');
        }
      }
    });
    observer.observe({ entryTypes: ['resource'] });
  }

  private observeLongTasks() {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            console.warn('长任务:', entry.duration, 'ms');
          }
        });
        observer.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        // longtask 可能不被支持
      }
    }
  }
}

// 初始化性能监控
if (import.meta.env.PROD) {
  PerformanceMonitor.getInstance();
}
```

## 使用建议

### 1. 图片优化
- 所有列表页的图片使用 `v-lazy` 指令
- 首屏关键图片不使用懒加载
- 为图片设置合适的尺寸和格式

### 2. 缓存策略
- 列表数据：5 分钟缓存
- 详情数据：10 分钟缓存
- 配置数据：30 分钟缓存
- 用户数据：1 小时缓存

### 3. 代码分割
- 路由级别自动分割
- 大型组件手动分割
- 第三方库按需引入

### 4. 预加载
- 预加载下一页数据
- 预加载可能访问的路由
- 使用 `requestIdleCallback` 避免阻塞

这些示例展示了如何在实际项目中综合运用所有性能优化技术，以达到最佳的用户体验。
