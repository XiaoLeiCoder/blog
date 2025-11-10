<template>
  <div class="category-page">
    <div class="page-header">
      <h1 class="page-title">文章分类</h1>
      <p class="page-description">按分类浏览文章</p>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- 分类列表 -->
    <div v-else-if="categories.length > 0" class="categories-grid">
      <router-link
        v-for="category in categories"
        :key="category.id"
        :to="`/categories/${category.id}`"
        class="category-card"
      >
        <div class="category-icon">{{ category.icon || '📁' }}</div>
        <h3 class="category-name">{{ category.name }}</h3>
        <p v-if="category.description" class="category-description">
          {{ category.description }}
        </p>
        <div class="category-count">
          {{ category.articleCount }} 篇文章
        </div>
      </router-link>
    </div>

    <!-- 空状态 -->
    <a-empty v-else description="暂无分类" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useSeo } from '@/composables/useSeo';
import type { Category } from '@/types';
import { getCategoryList } from '@/api/category';

// SEO 配置
useSeo({
  title: '文章分类',
  description: '按分类浏览博客文章，包括技术、生活、读书等多个分类',
  keywords: '文章分类,博客分类,分类列表',
});

// 分类列表
const categories = ref<Category[]>([]);
const loading = ref(false);

// 加载分类列表
const loadCategories = async () => {
  try {
    loading.value = true;
    const response = await getCategoryList();
    categories.value = response.data || [];
  } catch (error) {
    console.error('加载分类列表失败:', error);
    // 使用模拟数据
    categories.value = [
      {
        id: '1',
        name: '技术',
        slug: 'tech',
        description: '技术相关文章',
        icon: '💻',
        articleCount: 15,
        createdAt: new Date(),
      },
      {
        id: '2',
        name: '生活',
        slug: 'life',
        description: '生活随笔',
        icon: '🌈',
        articleCount: 8,
        createdAt: new Date(),
      },
      {
        id: '3',
        name: '读书',
        slug: 'reading',
        description: '读书笔记',
        icon: '📚',
        articleCount: 12,
        createdAt: new Date(),
      },
    ];
  } finally {
    loading.value = false;
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadCategories();
});
</script>

<style scoped>
.category-page {
  min-height: 100vh;
  padding: 20px 0;
}

/* 页面头部 */
.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary, #333333);
  margin: 0 0 12px 0;
}

.page-description {
  font-size: 16px;
  color: var(--text-secondary, #666666);
  margin: 0;
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* 分类网格 */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

/* 分类卡片 */
.category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 24px;
  background: var(--bg-primary, #ffffff);
  border: 2px solid var(--border-color, #e0e0e0);
  border-radius: 12px;
  text-decoration: none;
  transition: all 0.3s ease;
  cursor: pointer;
}

.category-card:hover {
  border-color: var(--primary-color, #1890ff);
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.15);
  transform: translateY(-4px);
}

.category-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.category-name {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 8px 0;
  text-align: center;
}

.category-description {
  font-size: 14px;
  color: var(--text-secondary, #666666);
  margin: 0 0 16px 0;
  text-align: center;
  line-height: 1.6;
}

.category-count {
  font-size: 14px;
  color: var(--primary-color, #1890ff);
  font-weight: 500;
}

/* 响应式 */
@media (max-width: 768px) {
  .page-title {
    font-size: 28px;
  }

  .categories-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
  }

  .category-card {
    padding: 32px 20px;
  }
}

@media (max-width: 480px) {
  .categories-grid {
    grid-template-columns: 1fr;
  }
}
</style>
