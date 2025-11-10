<template>
  <div class="about-page">
    <!-- 博主信息 -->
    <section class="blogger-section">
      <div class="blogger-card">
        <a-avatar :size="120" :src="bloggerInfo.avatar" class="blogger-avatar">
          {{ bloggerInfo.name[0] }}
        </a-avatar>
        
        <h1 class="blogger-name">{{ bloggerInfo.name }}</h1>
        
        <p class="blogger-bio">{{ bloggerInfo.bio }}</p>
        
        <!-- 社交链接 -->
        <div v-if="bloggerInfo.socialLinks" class="social-links">
          <a
            v-if="bloggerInfo.socialLinks.github"
            :href="bloggerInfo.socialLinks.github"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link"
            title="GitHub"
          >
            <span class="social-icon">🐙</span>
          </a>
          <a
            v-if="bloggerInfo.socialLinks.twitter"
            :href="bloggerInfo.socialLinks.twitter"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link"
            title="Twitter"
          >
            <span class="social-icon">🐦</span>
          </a>
          <a
            v-if="bloggerInfo.socialLinks.email"
            :href="`mailto:${bloggerInfo.socialLinks.email}`"
            class="social-link"
            title="Email"
          >
            <span class="social-icon">📧</span>
          </a>
        </div>
        
        <!-- 统计信息 -->
        <div class="blogger-stats">
          <div class="stat-item">
            <div class="stat-value">{{ stats.articleCount }}</div>
            <div class="stat-label">文章</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ stats.categoryCount }}</div>
            <div class="stat-label">分类</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ stats.tagCount }}</div>
            <div class="stat-label">标签</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 文章归档 -->
    <section class="archive-section">
      <h2 class="section-title">文章归档</h2>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <a-spin size="large" tip="加载中..." />
      </div>
      
      <!-- 归档列表 -->
      <div v-else-if="archives.length > 0" class="archive-list">
        <div v-for="archive in archives" :key="archive.year + '-' + archive.month" class="archive-item">
          <div class="archive-header" @click="toggleArchive(archive)">
            <h3 class="archive-date">
              {{ archive.year }} 年 {{ archive.month }} 月
              <span class="archive-count">({{ archive.articles.length }})</span>
            </h3>
            <span class="archive-toggle">{{ archive.expanded ? '▼' : '▶' }}</span>
          </div>
          
          <transition name="slide">
            <div v-if="archive.expanded" class="archive-articles">
              <router-link
                v-for="article in archive.articles"
                :key="article.id"
                :to="`/articles/${article.id}`"
                class="archive-article"
              >
                <span class="article-date">{{ formatDate(article.publishedAt || article.createdAt, 'MM-DD') }}</span>
                <span class="article-title">{{ article.title }}</span>
              </router-link>
            </div>
          </transition>
        </div>
      </div>
      
      <!-- 空状态 -->
      <a-empty v-else description="暂无文章" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useSeo } from '@/composables/useSeo';
import type { Article } from '@/types';
import { getArticleList } from '@/api/article';
import { formatDate as formatDateUtil } from '@/utils/format';

// SEO 配置
useSeo({
  title: '关于我',
  description: '了解博主的个人信息、技术背景和文章归档',
  keywords: '关于,博主介绍,个人简介,文章归档',
});

// 博主信息
const bloggerInfo = ref({
  name: '博主昵称',
  avatar: 'https://via.placeholder.com/120',
  bio: '这是一段关于博主的简介。热爱技术，喜欢分享，记录生活点滴。',
  socialLinks: {
    github: 'https://github.com',
    twitter: 'https://twitter.com',
    email: 'blogger@example.com',
  },
});

// 统计信息
const stats = ref({
  articleCount: 0,
  categoryCount: 0,
  tagCount: 0,
});

// 归档数据
interface Archive {
  year: number;
  month: number;
  articles: Article[];
  expanded: boolean;
}

const archives = ref<Archive[]>([]);
const loading = ref(false);

// 格式化日期
const formatDate = (date: Date, format: string = 'YYYY-MM-DD') => {
  return formatDateUtil(date, format);
};

// 加载归档数据
const loadArchives = async () => {
  try {
    loading.value = true;
    
    // 获取所有已发布的文章
    const response = await getArticleList({
      page: 1,
      pageSize: 1000,
      status: 'published',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
    
    const articles = response.data?.list || [];
    stats.value.articleCount = articles.length;
    
    // 按年月分组
    const archiveMap = new Map<string, Article[]>();
    
    articles.forEach((article) => {
      const date = new Date(article.publishedAt || article.createdAt);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const key = `${year}-${month}`;
      
      if (!archiveMap.has(key)) {
        archiveMap.set(key, []);
      }
      archiveMap.get(key)!.push(article);
    });
    
    // 转换为数组并排序
    archives.value = Array.from(archiveMap.entries())
      .map(([key, articles]) => {
        const [year, month] = key.split('-').map(Number);
        return {
          year,
          month,
          articles,
          expanded: false,
        };
      })
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
    
    // 默认展开第一个
    if (archives.value.length > 0) {
      archives.value[0].expanded = true;
    }
  } catch (error) {
    console.error('加载归档数据失败:', error);
    
    // 使用模拟数据
    const mockArticles: Article[] = Array.from({ length: 20 }, (_, i) => ({
      id: String(i + 1),
      title: `示例文章 ${i + 1}`,
      content: '',
      summary: '',
      author: { id: '1', name: '博主' },
      categoryId: '1',
      category: {
        id: '1',
        name: '技术',
        slug: 'tech',
        articleCount: 10,
        createdAt: new Date(),
      },
      tags: [],
      status: 'published' as const,
      viewCount: 0,
      likeCount: 0,
      commentCount: 0,
      seo: {},
      createdAt: new Date(2024, 0, i + 1),
      updatedAt: new Date(),
      publishedAt: new Date(2024, 0, i + 1),
    }));
    
    stats.value.articleCount = mockArticles.length;
    stats.value.categoryCount = 5;
    stats.value.tagCount = 12;
    
    // 按年月分组
    const archiveMap = new Map<string, Article[]>();
    mockArticles.forEach((article) => {
      const date = new Date(article.publishedAt || article.createdAt);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const key = `${year}-${month}`;
      
      if (!archiveMap.has(key)) {
        archiveMap.set(key, []);
      }
      archiveMap.get(key)!.push(article);
    });
    
    archives.value = Array.from(archiveMap.entries())
      .map(([key, articles]) => {
        const [year, month] = key.split('-').map(Number);
        return {
          year,
          month,
          articles,
          expanded: false,
        };
      })
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
    
    if (archives.value.length > 0) {
      archives.value[0].expanded = true;
    }
  } finally {
    loading.value = false;
  }
};

// 切换归档展开/收起
const toggleArchive = (archive: Archive) => {
  archive.expanded = !archive.expanded;
};

// 组件挂载时加载数据
onMounted(() => {
  loadArchives();
});
</script>

<style scoped>
.about-page {
  min-height: 100vh;
  padding: 20px 0;
}

/* 博主信息区域 */
.blogger-section {
  margin-bottom: 60px;
}

.blogger-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 40px;
  background: var(--bg-primary, #ffffff);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.blogger-avatar {
  margin-bottom: 24px;
  border: 4px solid var(--primary-color, #1890ff);
}

.blogger-name {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary, #333333);
  margin: 0 0 16px 0;
}

.blogger-bio {
  font-size: 16px;
  color: var(--text-secondary, #666666);
  text-align: center;
  line-height: 1.8;
  max-width: 600px;
  margin: 0 0 24px 0;
}

/* 社交链接 */
.social-links {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: var(--bg-secondary, #f5f5f5);
  border-radius: 50%;
  text-decoration: none;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: var(--primary-color, #1890ff);
  transform: translateY(-4px);
}

.social-icon {
  font-size: 24px;
}

/* 统计信息 */
.blogger-stats {
  display: flex;
  gap: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--border-color, #e0e0e0);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary-color, #1890ff);
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary, #666666);
}

/* 归档区域 */
.archive-section {
  background: var(--bg-primary, #ffffff);
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 32px 0;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--primary-color, #1890ff);
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

/* 归档列表 */
.archive-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.archive-item {
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  overflow: hidden;
}

.archive-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: var(--bg-secondary, #f5f5f5);
  cursor: pointer;
  transition: background 0.2s;
}

.archive-header:hover {
  background: var(--border-color, #e0e0e0);
}

.archive-date {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0;
}

.archive-count {
  font-size: 14px;
  color: var(--text-secondary, #666666);
  font-weight: normal;
  margin-left: 8px;
}

.archive-toggle {
  font-size: 12px;
  color: var(--text-secondary, #666666);
}

/* 归档文章列表 */
.archive-articles {
  display: flex;
  flex-direction: column;
}

.archive-article {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 20px;
  text-decoration: none;
  color: var(--text-primary, #333333);
  border-top: 1px solid var(--border-color, #e0e0e0);
  transition: all 0.2s;
}

.archive-article:hover {
  background: var(--bg-secondary, #f5f5f5);
  padding-left: 28px;
}

.article-date {
  flex-shrink: 0;
  font-size: 14px;
  color: var(--text-secondary, #999999);
  font-family: monospace;
}

.article-title {
  flex: 1;
  font-size: 15px;
  color: var(--text-primary, #333333);
  transition: color 0.2s;
}

.archive-article:hover .article-title {
  color: var(--primary-color, #1890ff);
}

/* 动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
}

.slide-enter-to,
.slide-leave-from {
  opacity: 1;
  max-height: 1000px;
}

/* 响应式 */
@media (max-width: 768px) {
  .blogger-card {
    padding: 40px 24px;
  }

  .blogger-name {
    font-size: 28px;
  }

  .blogger-stats {
    gap: 32px;
  }

  .stat-value {
    font-size: 28px;
  }

  .archive-section {
    padding: 24px;
  }

  .section-title {
    font-size: 20px;
  }

  .archive-date {
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .blogger-stats {
    gap: 24px;
  }

  .stat-value {
    font-size: 24px;
  }

  .archive-article {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
