<template>
  <div class="tag-detail-page">
    <!-- 标签头部 -->
    <div v-if="tag" class="tag-header">
      <h1 class="tag-name" :style="{ color: tag.color || '#1890ff' }">
        #{{ tag.name }}
      </h1>
      <div class="tag-stats">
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
    <a-empty v-else description="该标签下暂无文章" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { useArticleStore } from '@/stores/article';
import ArticleCard from '@/components/article/ArticleCard.vue';
import { getTagById } from '@/api/tag';
import type { Tag } from '@/types';

// Router
const route = useRoute();

// Store
const articleStore = useArticleStore();

// 标签信息
const tag = ref<Tag | null>(null);

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 12,
});

// 加载标签信息
const loadTag = async () => {
  const tagId = route.params.id as string;
  if (!tagId) return;

  try {
    const response = await getTagById(tagId);
    tag.value = response.data;
  } catch (error) {
    console.error('加载标签信息失败:', error);
    // 使用模拟数据
    tag.value = {
      id: tagId,
      name: 'Vue',
      slug: 'vue',
      color: '#42b883',
      articleCount: 12,
      createdAt: new Date(),
    };
  }
};

// 加载文章列表
const loadArticles = async () => {
  const tagId = route.params.id as string;
  if (!tagId) return;

  try {
    await articleStore.fetchArticles({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      tagId,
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
    if (route.name === 'TagDetail') {
      pagination.value.page = 1;
      loadTag();
      loadArticles();
    }
  }
);

// 组件挂载时加载数据
onMounted(() => {
  loadTag();
  loadArticles();
});
</script>

<style scoped>
.tag-detail-page {
  min-height: 100vh;
  padding: 20px 0;
}

/* 标签头部 */
.tag-header {
  text-align: center;
  padding: 40px 20px;
  margin-bottom: 40px;
  background: var(--bg-secondary, #f5f5f5);
  border-radius: 12px;
}

.tag-name {
  font-size: 48px;
  font-weight: 700;
  margin: 0 0 16px 0;
}

.tag-stats {
  font-size: 14px;
  color: var(--text-secondary, #666666);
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
  .tag-header {
    padding: 32px 16px;
  }

  .tag-name {
    font-size: 36px;
  }

  .articles-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
</style>
