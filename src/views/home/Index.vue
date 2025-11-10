<template>
  <div class="home-page">
    <!-- 轮播图/推荐文章 -->
    <section v-if="featuredArticles.length > 0" class="featured-section" aria-label="推荐文章">
      <a-carousel autoplay :dots="{ className: 'custom-dots' }">
        <div v-for="article in featuredArticles" :key="article.id" class="carousel-item">
          <router-link :to="`/articles/${article.id}`" class="carousel-link">
            <div class="carousel-image" :style="{ backgroundImage: `url(${article.coverImage})` }">
              <div class="carousel-overlay">
                <h2 class="carousel-title">{{ article.title }}</h2>
                <p class="carousel-summary">{{ article.summary }}</p>
                <div class="carousel-meta">
                  <span class="meta-item">
                    <span class="meta-icon">📅</span>
                    {{ formatDate(article.publishedAt || article.createdAt) }}
                  </span>
                  <span class="meta-item">
                    <span class="meta-icon">👁️</span>
                    {{ article.viewCount }}
                  </span>
                </div>
              </div>
            </div>
          </router-link>
        </div>
      </a-carousel>
    </section>

    <!-- 文章列表 -->
    <section class="articles-section" aria-label="最新文章">
      <header class="section-header">
        <h2 class="section-title">最新文章</h2>
      </header>

      <!-- 加载状态 - 骨架屏 -->
      <div v-if="articleStore.loading" class="articles-grid">
        <card-skeleton v-for="i in pagination.pageSize" :key="i" :rows="3" />
      </div>

      <!-- 文章列表 -->
      <div v-else-if="articleStore.articles.length > 0" class="articles-grid">
        <article-card
          v-for="article in articleStore.articles"
          :key="article.id"
          :article="article"
          layout="card"
        />
      </div>

      <!-- 空状态 -->
      <a-empty v-else description="暂无文章" />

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
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useArticleStore } from '@/stores/article';
import { useSeo } from '@/composables/useSeo';
import ArticleCard from '@/components/article/ArticleCard.vue';
import CardSkeleton from '@/components/common/CardSkeleton.vue';
import { formatDate as formatDateUtil } from '@/utils/format';
import type { Article } from '@/types';

// SEO 配置
useSeo({
  title: '首页',
  description: '欢迎来到我的博客，这里分享技术文章、编程经验和生活感悟',
  keywords: '博客首页,技术博客,编程,前端开发,Vue,TypeScript',
});

// Store
const articleStore = useArticleStore();

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 12,
});

// 推荐文章（取前3篇浏览量最高的文章）
const featuredArticles = ref<Article[]>([]);

// 格式化日期
const formatDate = (date: Date) => {
  return formatDateUtil(date, 'YYYY-MM-DD');
};

// 加载文章列表
const loadArticles = async () => {
  try {
    await articleStore.fetchArticles({
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      status: 'published',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  } catch (error) {
    console.error('加载文章列表失败:', error);
  }
};

// 加载推荐文章
const loadFeaturedArticles = async () => {
  try {
    // 获取浏览量最高的前3篇文章作为推荐
    await articleStore.fetchArticles({
      page: 1,
      pageSize: 3,
      status: 'published',
      sortBy: 'viewCount',
      sortOrder: 'desc',
    });
    
    // 保存推荐文章
    featuredArticles.value = [...articleStore.articles];
    
    // 重新加载普通文章列表
    await loadArticles();
  } catch (error) {
    console.error('加载推荐文章失败:', error);
  }
};

// 页码变化处理
const handlePageChange = (page: number) => {
  pagination.value.page = page;
  loadArticles();
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 组件挂载时加载数据
onMounted(() => {
  loadFeaturedArticles();
});
</script>

<style scoped>
.home-page {
  min-height: 100vh;
}

/* 推荐文章轮播 */
.featured-section {
  margin-bottom: 40px;
}

.carousel-item {
  height: 400px;
  overflow: hidden;
}

.carousel-link {
  display: block;
  height: 100%;
  text-decoration: none;
}

.carousel-image {
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
}

.carousel-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 40px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  color: white;
}

.carousel-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 12px 0;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.carousel-summary {
  font-size: 16px;
  margin: 0 0 16px 0;
  color: rgba(255, 255, 255, 0.9);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.carousel-meta {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.meta-icon {
  font-size: 16px;
}

/* 文章列表区域 */
.articles-section {
  padding: 20px 0;
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--primary-color, #1890ff);
  display: inline-block;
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

/* 自定义轮播点样式 */
:deep(.custom-dots) {
  bottom: 20px;
}

:deep(.custom-dots li button) {
  background: rgba(255, 255, 255, 0.5);
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

:deep(.custom-dots li.slick-active button) {
  background: white;
  width: 30px;
  border-radius: 5px;
}

/* 响应式 */
@media (max-width: 1024px) {
  .articles-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .carousel-item {
    height: 300px;
  }

  .carousel-overlay {
    padding: 24px;
  }

  .carousel-title {
    font-size: 24px;
  }

  .carousel-summary {
    font-size: 14px;
    -webkit-line-clamp: 1;
  }

  .articles-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .section-title {
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .carousel-item {
    height: 250px;
  }

  .carousel-title {
    font-size: 20px;
  }

  .carousel-meta {
    font-size: 12px;
    gap: 12px;
  }
}
</style>
