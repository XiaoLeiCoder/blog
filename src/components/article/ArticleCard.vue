<template>
  <article 
    class="article-card"
    :class="`article-card-${layout}`"
  >
    <router-link :to="`/articles/${article.id}`" class="card-link">
      <!-- 封面图 -->
      <div v-if="article.coverImage" class="card-cover">
        <img :src="article.coverImage" :alt="article.title" />
      </div>

      <!-- 内容区 -->
      <div class="card-content">
        <!-- 标题 -->
        <h3 class="card-title">{{ article.title }}</h3>

        <!-- 摘要 -->
        <p v-if="article.summary" class="card-summary">{{ article.summary }}</p>

        <!-- 元数据 -->
        <div class="card-meta">
          <!-- 分类 -->
          <span v-if="article.category" class="meta-item meta-category">
            <span class="meta-icon">{{ article.category.icon || '📁' }}</span>
            <span>{{ article.category.name }}</span>
          </span>

          <!-- 标签 -->
          <div v-if="article.tags && article.tags.length > 0" class="meta-tags">
            <a-tag 
              v-for="tag in article.tags.slice(0, 3)" 
              :key="tag.id"
              :color="tag.color"
              class="article-tag"
            >
              {{ tag.name }}
            </a-tag>
          </div>

          <!-- 发布时间 -->
          <span class="meta-item meta-date">
            <span class="meta-icon">📅</span>
            <span>{{ formatDate(article.publishedAt || article.createdAt) }}</span>
          </span>

          <!-- 统计信息 -->
          <div class="meta-stats">
            <span class="stat-item">
              <span class="stat-icon">👁️</span>
              <span>{{ article.viewCount }}</span>
            </span>
            <span class="stat-item">
              <span class="stat-icon">❤️</span>
              <span>{{ article.likeCount }}</span>
            </span>
            <span class="stat-item">
              <span class="stat-icon">💬</span>
              <span>{{ article.commentCount }}</span>
            </span>
          </div>
        </div>

        <!-- 作者信息 -->
        <div v-if="showAuthor" class="card-author">
          <a-avatar :size="24" :src="article.author.avatar">
            {{ article.author.name[0] }}
          </a-avatar>
          <span class="author-name">{{ article.author.name }}</span>
        </div>
      </div>
    </router-link>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Article } from '@/types';
import { formatDate as formatDateUtil } from '@/utils/format';

// Props
interface Props {
  article: Article;
  layout?: 'card' | 'list';
  showAuthor?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'card',
  showAuthor: false,
});

// 格式化日期
const formatDate = (date: Date) => {
  return formatDateUtil(date, 'YYYY-MM-DD');
};
</script>

<style scoped>
.article-card {
  background: var(--bg-primary, #ffffff);
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid var(--border-color, #e0e0e0);
}

.article-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
}

.card-link {
  display: block;
  text-decoration: none;
  color: inherit;
}

/* 卡片布局 */
.article-card-card {
  display: flex;
  flex-direction: column;
}

.article-card-card .card-cover {
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.article-card-card .card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.article-card-card:hover .card-cover img {
  transform: scale(1.05);
}

.article-card-card .card-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 列表布局 */
.article-card-list {
  display: flex;
  flex-direction: row;
}

.article-card-list .card-cover {
  width: 240px;
  height: 160px;
  flex-shrink: 0;
  overflow: hidden;
}

.article-card-list .card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.article-card-list:hover .card-cover img {
  transform: scale(1.05);
}

.article-card-list .card-content {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 标题 */
.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.2s;
}

.article-card:hover .card-title {
  color: var(--primary-color, #1890ff);
}

/* 摘要 */
.card-summary {
  font-size: 14px;
  color: var(--text-secondary, #666666);
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 元数据 */
.card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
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

.meta-category {
  color: var(--primary-color, #1890ff);
  font-weight: 500;
}

.meta-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.article-tag {
  margin: 0;
  font-size: 12px;
}

.meta-stats {
  display: flex;
  gap: 12px;
  margin-left: auto;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-icon {
  font-size: 14px;
}

/* 作者信息 */
.card-author {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color, #e0e0e0);
}

.author-name {
  font-size: 13px;
  color: var(--text-secondary, #666666);
}

/* 响应式 */
@media (max-width: 768px) {
  .article-card-list {
    flex-direction: column;
  }

  .article-card-list .card-cover {
    width: 100%;
    height: 180px;
  }

  .card-title {
    font-size: 16px;
  }

  .card-summary {
    -webkit-line-clamp: 2;
  }

  .meta-stats {
    margin-left: 0;
  }
}
</style>
