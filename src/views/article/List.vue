<template>
  <div class="article-list-page">
    <!-- 页面标题和筛选器 -->
    <div class="page-header">
      <h1 class="page-title">文章列表</h1>
      
      <!-- 筛选和排序 -->
      <div class="filters">
        <a-space wrap>
          <!-- 排序方式 -->
          <a-select
            v-model:value="filters.sortBy"
            style="width: 150px"
            @change="handleFilterChange"
          >
            <a-select-option value="createdAt">最新发布</a-select-option>
            <a-select-option value="viewCount">最多浏览</a-select-option>
            <a-select-option value="likeCount">最多点赞</a-select-option>
          </a-select>

          <!-- 布局切换 -->
          <a-radio-group v-model:value="layout" button-style="solid">
            <a-radio-button value="card">
              <span class="layout-icon">⊞</span>
              卡片
            </a-radio-button>
            <a-radio-button value="list">
              <span class="layout-icon">☰</span>
              列表
            </a-radio-button>
          </a-radio-group>
        </a-space>
      </div>
    </div>

    <!-- 搜索关键词提示 -->
    <div v-if="searchKeyword" class="search-info">
      <a-alert
        :message="`搜索关键词: ${searchKeyword}`"
        type="info"
        closable
        @close="clearSearch"
      />
    </div>

    <!-- 加载状态 -->
    <div v-if="articleStore.loading" class="loading-container">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- 文章列表 -->
    <div v-else-if="articleStore.articles.length > 0">
      <!-- 卡片布局 -->
      <div v-if="layout === 'card'" class="articles-grid">
        <article-card
          v-for="article in articleStore.articles"
          :key="article.id"
          :article="article"
          layout="card"
        />
      </div>

      <!-- 列表布局 -->
      <div v-else class="articles-list">
        <article-card
          v-for="article in articleStore.articles"
          :key="article.id"
          :article="article"
          layout="list"
        />
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <a-pagination
          v-model:current="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="articleStore.total"
          :show-size-changer="true"
          :show-total="(total) => `共 ${total} 篇文章`"
          :page-size-options="['10', '20', '30', '50']"
          @change="handlePageChange"
          @show-size-change="handlePageSizeChange"
        />
      </div>
    </div>

    <!-- 空状态 -->
    <a-empty v-else description="暂无文章" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useArticleStore } from '@/stores/article';
import { useSeo } from '@/composables/useSeo';
import ArticleCard from '@/components/article/ArticleCard.vue';

// Router
const route = useRoute();
const router = useRouter();

// Store
const articleStore = useArticleStore();

// 布局模式
const layout = ref<'card' | 'list'>('card');

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 20,
});

// 筛选参数
const filters = ref({
  sortBy: 'createdAt' as 'createdAt' | 'viewCount' | 'likeCount',
  sortOrder: 'desc' as 'asc' | 'desc',
});

// 搜索关键词
const searchKeyword = ref('');

// 动态 SEO 配置
const seoTitle = computed(() => {
  if (searchKeyword.value) {
    return `搜索: ${searchKeyword.value}`;
  }
  return '文章列表';
});

const seoDescription = computed(() => {
  if (searchKeyword.value) {
    return `搜索关键词"${searchKeyword.value}"的相关文章`;
  }
  return '浏览所有技术文章，涵盖前端开发、编程技巧、技术分享等内容';
});

watch([seoTitle, seoDescription], () => {
  useSeo({
    title: seoTitle.value,
    description: seoDescription.value,
    keywords: '文章列表,技术文章,博客文章,编程教程',
  });
}, { immediate: true });

// 加载文章列表
const loadArticles = async () => {
  try {
    await articleStore.fetchArticles({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      keyword: searchKeyword.value || undefined,
      status: 'published',
      sortBy: filters.value.sortBy,
      sortOrder: filters.value.sortOrder,
    });
  } catch (error) {
    console.error('加载文章列表失败:', error);
  }
};

// 筛选变化处理
const handleFilterChange = () => {
  pagination.value.page = 1;
  loadArticles();
};

// 页码变化处理
const handlePageChange = (page: number, pageSize: number) => {
  pagination.value.page = page;
  pagination.value.pageSize = pageSize;
  loadArticles();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 每页数量变化处理
const handlePageSizeChange = (current: number, size: number) => {
  pagination.value.page = 1;
  pagination.value.pageSize = size;
  loadArticles();
};

// 清除搜索
const clearSearch = () => {
  searchKeyword.value = '';
  router.push({ path: '/articles' });
  loadArticles();
};

// 监听路由查询参数变化
watch(
  () => route.query,
  (query) => {
    searchKeyword.value = (query.keyword as string) || '';
    pagination.value.page = 1;
    loadArticles();
  },
  { immediate: true }
);

// 组件挂载时加载数据
onMounted(() => {
  searchKeyword.value = (route.query.keyword as string) || '';
});
</script>

<style scoped>
.article-list-page {
  min-height: 100vh;
  padding: 20px 0;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0;
}

.filters {
  display: flex;
  gap: 12px;
}

.layout-icon {
  margin-right: 4px;
}

/* 搜索信息 */
.search-info {
  margin-bottom: 20px;
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* 卡片布局 */
.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

/* 列表布局 */
.articles-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 40px;
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

/* 响应式 */
@media (max-width: 1024px) {
  .articles-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-title {
    font-size: 24px;
  }

  .filters {
    width: 100%;
  }

  .articles-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
</style>
