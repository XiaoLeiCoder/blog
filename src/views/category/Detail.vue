<template>
  <div class="category-detail-page">
    <!-- 分类头部 -->
    <div v-if="category" class="category-header">
      <div class="category-icon">{{ category.icon || '📁' }}</div>
      <h1 class="category-name">{{ category.name }}</h1>
      <p v-if="category.description" class="category-description">
        {{ category.description }}
      </p>
      <div class="category-stats">
        共 {{ articleStore.total }} 篇文章
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="articleStore.loading" class="loading-container">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- 文章列表 -->
    <div v-else-if="articleStore.articles.length > 0">
      <div class="articles-grid">
        <article-card
          v-for="article in articleStore.articles"
          :key="article.id"
          :article="article"
          layout="card"
        />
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
    <a-empty v-else description="该分类下暂无文章" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { useArticleStore } from '@/stores/article';
import ArticleCard from '@/components/article/ArticleCard.vue';
import { getCategoryById } from '@/api/category';
import type { Category } from '@/types';

// Router
const route = useRoute();

// Store
const articleStore = useArticleStore();

// 分类信息
const category = ref<Category | null>(null);

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 12,
});

// 加载分类信息
const loadCategory = async () => {
  const categoryId = route.params.id as string;
  if (!categoryId) return;

  try {
    const response = await getCategoryById(categoryId);
    category.value = response.data;
  } catch (error) {
    console.error('加载分类信息失败:', error);
    // 使用模拟数据
    category.value = {
      id: categoryId,
      name: '技术',
      slug: 'tech',
      description: '技术相关文章',
      icon: '💻',
      articleCount: 15,
      createdAt: new Date(),
    };
  }
};

// 加载文章列表
const loadArticles = async () => {
  const categoryId = route.params.id as string;
  if (!categoryId) return;

  try {
    await articleStore.fetchArticles({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      categoryId,
      status: 'published',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  } catch (error) {
    message.error('加载文章列表失败');
    console.error('加载文章列表失败:', error);
  }
};

// 页码变化处理
const handlePageChange = (page: number) => {
  pagination.value.page = page;
  loadArticles();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 监听路由变化
watch(
  () => route.params.id,
  () => {
    if (route.name === 'CategoryDetail') {
      pagination.value.page = 1;
      loadCategory();
      loadArticles();
    }
  }
);

// 组件挂载时加载数据
onMounted(() => {
  loadCategory();
  loadArticles();
});
</script>

<style scoped>
.category-detail-page {
  min-height: 100vh;
  padding: 20px 0;
}

/* 分类头部 */
.category-header {
  text-align: center;
  padding: 40px 20px;
  margin-bottom: 40px;
  background: var(--bg-secondary, #f5f5f5);
  border-radius: 12px;
}

.category-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.category-name {
  font-size: 36px;
  font-weight: 700;
  color: var(--text-primary, #333333);
  margin: 0 0 12px 0;
}

.category-description {
  font-size: 16px;
  color: var(--text-secondary, #666666);
  margin: 0 0 16px 0;
  line-height: 1.6;
}

.category-stats {
  font-size: 14px;
  color: var(--primary-color, #1890ff);
  font-weight: 500;
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* 文章网格 */
.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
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
  .category-header {
    padding: 32px 16px;
  }

  .category-icon {
    font-size: 48px;
  }

  .category-name {
    font-size: 28px;
  }

  .articles-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
</style>
