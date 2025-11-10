<template>
  <div class="search-page">
    <!-- 搜索头部 -->
    <div class="search-header">
      <h1 class="page-title">搜索结果</h1>
      
      <!-- 搜索框 -->
      <div class="search-box">
        <a-input-search
          v-model:value="keyword"
          placeholder="搜索文章..."
          size="large"
          enter-button="搜索"
          @search="handleSearch"
        />
      </div>

      <!-- 搜索信息 -->
      <div v-if="keyword" class="search-info">
        <span class="search-keyword">关键词: "{{ keyword }}"</span>
        <span class="search-count">找到 {{ articleStore.total }} 篇文章</span>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="articleStore.loading" class="loading-container">
      <a-spin size="large" tip="搜索中..." />
    </div>

    <!-- 搜索结果 -->
    <div v-else-if="keyword && articleStore.articles.length > 0">
      <div class="search-results">
        <div
          v-for="article in articleStore.articles"
          :key="article.id"
          class="result-item"
        >
          <router-link :to="`/articles/${article.id}`" class="result-link">
            <!-- 文章标题（高亮关键词） -->
            <h3 class="result-title" v-html="highlightKeyword(article.title)"></h3>
            
            <!-- 文章摘要（高亮关键词） -->
            <p class="result-summary" v-html="highlightKeyword(article.summary || '')"></p>
            
            <!-- 元数据 -->
            <div class="result-meta">
              <!-- 分类 -->
              <span v-if="article.category" class="meta-item">
                <span class="meta-icon">📁</span>
                {{ article.category.name }}
              </span>
              
              <!-- 标签 -->
              <span v-if="article.tags && article.tags.length > 0" class="meta-item">
                <span class="meta-icon">🏷️</span>
                {{ article.tags.map(t => t.name).join(', ') }}
              </span>
              
              <!-- 发布时间 -->
              <span class="meta-item">
                <span class="meta-icon">📅</span>
                {{ formatDate(article.publishedAt || article.createdAt) }}
              </span>
              
              <!-- 统计 -->
              <span class="meta-item">
                <span class="meta-icon">👁️</span>
                {{ article.viewCount }}
              </span>
            </div>
          </router-link>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="articleStore.total > pagination.pageSize" class="pagination-container">
        <a-pagination
          v-model:current="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="articleStore.total"
          :show-size-changer="false"
          :show-total="(total) => `共 ${total} 篇文章`"
          @change="handlePageChange"
        />
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else-if="keyword">
      <a-empty description="没有找到相关文章">
        <template #image>
          <span style="font-size: 64px">🔍</span>
        </template>
      </a-empty>
    </div>

    <!-- 初始状态 -->
    <div v-else class="initial-state">
      <div class="initial-icon">🔍</div>
      <p class="initial-text">请输入关键词搜索文章</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useArticleStore } from '@/stores/article';
import { formatDate as formatDateUtil } from '@/utils/format';

// Router
const route = useRoute();
const router = useRouter();

// Store
const articleStore = useArticleStore();

// 搜索关键词
const keyword = ref('');

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 20,
});

// 格式化日期
const formatDate = (date: Date) => {
  return formatDateUtil(date, 'YYYY-MM-DD');
};

// 高亮关键词
const highlightKeyword = (text: string) => {
  if (!keyword.value || !text) return text;
  
  const regex = new RegExp(`(${escapeRegExp(keyword.value)})`, 'gi');
  return text.replace(regex, '<mark class="highlight">$1</mark>');
};

// 转义正则表达式特殊字符
const escapeRegExp = (str: string) => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// 搜索文章
const searchArticles = async () => {
  if (!keyword.value.trim()) return;
  
  try {
    await articleStore.fetchArticles({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      keyword: keyword.value.trim(),
      status: 'published',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  } catch (error) {
    console.error('搜索文章失败:', error);
  }
};

// 搜索处理
const handleSearch = (value: string) => {
  if (!value.trim()) return;
  
  keyword.value = value.trim();
  pagination.value.page = 1;
  
  // 更新 URL
  router.push({
    path: '/search',
    query: { keyword: keyword.value },
  });
  
  searchArticles();
};

// 页码变化处理
const handlePageChange = (page: number) => {
  pagination.value.page = page;
  searchArticles();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 监听路由查询参数变化
watch(
  () => route.query.keyword,
  (newKeyword) => {
    if (newKeyword && typeof newKeyword === 'string') {
      keyword.value = newKeyword;
      pagination.value.page = 1;
      searchArticles();
    }
  },
  { immediate: true }
);

// 组件挂载时处理
onMounted(() => {
  const queryKeyword = route.query.keyword;
  if (queryKeyword && typeof queryKeyword === 'string') {
    keyword.value = queryKeyword;
    searchArticles();
  }
});
</script>

<style scoped>
.search-page {
  min-height: 100vh;
  padding: 20px 0;
}

/* 搜索头部 */
.search-header {
  margin-bottom: 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary, #333333);
  margin: 0 0 24px 0;
  text-align: center;
}

.search-box {
  max-width: 600px;
  margin: 0 auto 20px;
}

.search-info {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  font-size: 14px;
  color: var(--text-secondary, #666666);
}

.search-keyword {
  font-weight: 500;
  color: var(--text-primary, #333333);
}

.search-count {
  color: var(--primary-color, #1890ff);
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* 搜索结果 */
.search-results {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 40px;
}

/* 结果项 */
.result-item {
  background: var(--bg-primary, #ffffff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  padding: 24px;
  transition: all 0.3s ease;
}

.result-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-color: var(--primary-color, #1890ff);
}

.result-link {
  display: block;
  text-decoration: none;
  color: inherit;
}

.result-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 12px 0;
  line-height: 1.4;
  transition: color 0.2s;
}

.result-item:hover .result-title {
  color: var(--primary-color, #1890ff);
}

.result-summary {
  font-size: 15px;
  color: var(--text-secondary, #666666);
  line-height: 1.8;
  margin: 0 0 16px 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: var(--text-secondary, #999999);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-icon {
  font-size: 14px;
}

/* 高亮样式 */
:deep(.highlight) {
  background: #fff3cd;
  color: #856404;
  padding: 2px 4px;
  border-radius: 2px;
  font-weight: 600;
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

/* 初始状态 */
.initial-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  text-align: center;
}

.initial-icon {
  font-size: 80px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.initial-text {
  font-size: 16px;
  color: var(--text-secondary, #999999);
  margin: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .page-title {
    font-size: 28px;
  }

  .search-info {
    flex-direction: column;
    gap: 8px;
  }

  .result-item {
    padding: 20px;
  }

  .result-title {
    font-size: 18px;
  }

  .result-summary {
    font-size: 14px;
    -webkit-line-clamp: 2;
  }

  .result-meta {
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .result-item {
    padding: 16px;
  }

  .result-title {
    font-size: 16px;
  }
}
</style>
