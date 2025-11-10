<template>
  <div class="article-detail-page">
    <!-- 加载状态 -->
    <div v-if="articleStore.loading" class="loading-container">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- 文章内容 -->
    <div v-else-if="article" class="article-container">
      <!-- 文章头部 -->
      <header class="article-header">
        <h1 class="article-title">{{ article.title }}</h1>
        
        <div class="article-meta">
          <!-- 作者信息 -->
          <div class="meta-author">
            <a-avatar :size="40" :src="article.author.avatar">
              {{ article.author.name[0] }}
            </a-avatar>
            <div class="author-info">
              <div class="author-name">{{ article.author.name }}</div>
              <div class="publish-date">
                {{ formatDate(article.publishedAt || article.createdAt) }}
              </div>
            </div>
          </div>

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

        <!-- 分类和标签 -->
        <div class="article-taxonomy">
          <router-link
            v-if="article.category"
            :to="`/categories/${article.category.id}`"
            class="category-link"
          >
            <span class="category-icon">{{ article.category.icon || '📁' }}</span>
            {{ article.category.name }}
          </router-link>

          <div v-if="article.tags && article.tags.length > 0" class="tags-list">
            <router-link
              v-for="tag in article.tags"
              :key="tag.id"
              :to="`/tags/${tag.id}`"
              class="tag-link"
            >
              #{{ tag.name }}
            </router-link>
          </div>
        </div>

        <!-- 封面图 -->
        <div v-if="article.coverImage" class="article-cover">
          <img :src="article.coverImage" :alt="article.title" />
        </div>
      </header>

      <!-- 文章主体 -->
      <div class="article-body">
        <!-- 左侧：文章内容 -->
        <article class="article-content" :class="`font-size-${themeStore.fontSize}`">
          <div class="markdown-body" v-html="renderedContent"></div>
        </article>

        <!-- 右侧：目录和工具栏 -->
        <aside class="article-sidebar">
          <!-- 字体大小调整 -->
          <div class="sidebar-section font-size-control">
            <h4 class="section-title">字体大小</h4>
            <a-radio-group
              v-model:value="themeStore.fontSize"
              button-style="solid"
              size="small"
            >
              <a-radio-button value="small">小</a-radio-button>
              <a-radio-button value="medium">中</a-radio-button>
              <a-radio-button value="large">大</a-radio-button>
            </a-radio-group>
          </div>

          <!-- 文章目录 -->
          <div v-if="tocItems.length > 0" class="sidebar-section article-toc">
            <h4 class="section-title">目录</h4>
            <article-toc :content="article.content" />
          </div>

          <!-- 操作按钮 -->
          <div class="sidebar-section article-actions">
            <a-button
              type="primary"
              size="large"
              block
              :loading="liking"
              @click="handleLike"
            >
              <template #icon>
                <span>{{ liked ? '❤️' : '🤍' }}</span>
              </template>
              点赞 ({{ article.likeCount }})
            </a-button>

            <a-button
              size="large"
              block
              :loading="favoriting"
              @click="handleFavorite"
            >
              <template #icon>
                <span>{{ favorited ? '⭐' : '☆' }}</span>
              </template>
              {{ favorited ? '已收藏' : '收藏' }}
            </a-button>
          </div>
        </aside>
      </div>

      <!-- 评论区 -->
      <section class="comments-section" aria-label="评论区">
        <h2 class="section-title">评论 ({{ article.commentCount }})</h2>
        
        <!-- 评论表单 -->
        <comment-form :article-id="article.id" @submit="handleCommentSubmit" />

        <!-- 评论列表 -->
        <comment-list :article-id="article.id" />
      </section>
    </div>

    <!-- 文章不存在 -->
    <a-empty v-else description="文章不存在" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { useArticleStore } from '@/stores/article';
import { useThemeStore } from '@/stores/theme';
import { useSeo } from '@/composables/useSeo';
import ArticleToc from '@/components/article/ArticleToc.vue';
import CommentForm from '@/components/comment/CommentForm.vue';
import CommentList from '@/components/comment/CommentList.vue';
import { formatDate as formatDateUtil } from '@/utils/format';

// Router
const route = useRoute();

// Stores
const articleStore = useArticleStore();
const themeStore = useThemeStore();

// 文章数据
const article = computed(() => articleStore.currentArticle);

// 动态 SEO 配置
watch(article, (newArticle) => {
  if (newArticle) {
    useSeo({
      title: newArticle.seo?.title || newArticle.title,
      description: newArticle.seo?.description || newArticle.summary,
      keywords: newArticle.seo?.keywords || newArticle.tags?.map(tag => tag.name).join(','),
      image: newArticle.coverImage,
      url: `https://myblog.com/articles/${newArticle.id}`,
      type: 'article',
      author: newArticle.author.name,
    });
  }
}, { immediate: true });

// 点赞和收藏状态
const liked = ref(false);
const favorited = ref(false);
const liking = ref(false);
const favoriting = ref(false);

// 目录项
const tocItems = ref<Array<{ level: number; text: string; id: string }>>([]);

// 渲染后的 Markdown 内容
const renderedContent = computed(() => {
  if (!article.value) return '';
  
  // 简单的 Markdown 渲染（实际项目中应使用专业的 Markdown 库）
  let html = article.value.content;
  
  // 标题
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // 粗体
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // 斜体
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // 段落
  html = html.replace(/\n\n/g, '</p><p>');
  html = '<p>' + html + '</p>';
  
  return html;
});

// 格式化日期
const formatDate = (date: Date) => {
  return formatDateUtil(date, 'YYYY-MM-DD HH:mm');
};

// 解析目录
const parseToc = () => {
  if (!article.value) return;
  
  const headings = article.value.content.match(/^#{1,6} .+$/gm);
  if (!headings) {
    tocItems.value = [];
    return;
  }
  
  tocItems.value = headings.map((heading, index) => {
    const level = heading.match(/^#+/)?.[0].length || 1;
    const text = heading.replace(/^#+\s/, '');
    return {
      level,
      text,
      id: `heading-${index}`,
    };
  });
};

// 加载文章
const loadArticle = async () => {
  const articleId = route.params.id as string;
  if (!articleId) return;
  
  try {
    await articleStore.fetchArticleById(articleId);
    
    // 增加浏览量
    await articleStore.incrementViewCount(articleId);
    
    // 解析目录
    parseToc();
    
    // 检查点赞和收藏状态（从本地存储）
    checkLikeStatus();
    checkFavoriteStatus();
  } catch (error) {
    message.error('加载文章失败');
    console.error('加载文章失败:', error);
  }
};

// 检查点赞状态
const checkLikeStatus = () => {
  const likedArticles = JSON.parse(localStorage.getItem('likedArticles') || '[]');
  liked.value = likedArticles.includes(article.value?.id);
};

// 检查收藏状态
const checkFavoriteStatus = () => {
  const favoritedArticles = JSON.parse(localStorage.getItem('favoritedArticles') || '[]');
  favorited.value = favoritedArticles.includes(article.value?.id);
};

// 点赞处理
const handleLike = async () => {
  if (!article.value) return;
  
  if (liked.value) {
    message.info('您已经点赞过了');
    return;
  }
  
  try {
    liking.value = true;
    await articleStore.likeArticle(article.value.id);
    
    // 保存点赞状态到本地存储
    const likedArticles = JSON.parse(localStorage.getItem('likedArticles') || '[]');
    likedArticles.push(article.value.id);
    localStorage.setItem('likedArticles', JSON.stringify(likedArticles));
    
    liked.value = true;
    message.success('点赞成功');
  } catch (error) {
    message.error('点赞失败');
  } finally {
    liking.value = false;
  }
};

// 收藏处理
const handleFavorite = async () => {
  if (!article.value) return;
  
  try {
    favoriting.value = true;
    
    const favoritedArticles = JSON.parse(localStorage.getItem('favoritedArticles') || '[]');
    
    if (favorited.value) {
      // 取消收藏
      const index = favoritedArticles.indexOf(article.value.id);
      if (index > -1) {
        favoritedArticles.splice(index, 1);
      }
      favorited.value = false;
      message.success('已取消收藏');
    } else {
      // 添加收藏
      favoritedArticles.push(article.value.id);
      favorited.value = true;
      message.success('收藏成功');
    }
    
    localStorage.setItem('favoritedArticles', JSON.stringify(favoritedArticles));
  } catch (error) {
    message.error('操作失败');
  } finally {
    favoriting.value = false;
  }
};

// 评论提交处理
const handleCommentSubmit = () => {
  if (article.value) {
    article.value.commentCount += 1;
  }
};

// 监听路由变化
watch(
  () => route.params.id,
  () => {
    if (route.name === 'ArticleDetail') {
      loadArticle();
    }
  }
);

// 组件挂载时加载文章
onMounted(() => {
  loadArticle();
});
</script>

<style scoped>
.article-detail-page {
  min-height: 100vh;
  padding: 20px 0;
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* 文章容器 */
.article-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* 文章头部 */
.article-header {
  margin-bottom: 40px;
}

.article-title {
  font-size: 36px;
  font-weight: 700;
  color: var(--text-primary, #333333);
  margin: 0 0 24px 0;
  line-height: 1.3;
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.meta-author {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.author-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #333333);
}

.publish-date {
  font-size: 14px;
  color: var(--text-secondary, #999999);
}

.meta-stats {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: var(--text-secondary, #666666);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.stat-icon {
  font-size: 16px;
}

/* 分类和标签 */
.article-taxonomy {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.category-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  background: var(--primary-color, #1890ff);
  color: white;
  border-radius: 20px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.category-link:hover {
  opacity: 0.8;
  transform: translateY(-2px);
}

.category-icon {
  font-size: 16px;
}

.tags-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tag-link {
  padding: 4px 12px;
  background: var(--bg-secondary, #f5f5f5);
  color: var(--text-secondary, #666666);
  border-radius: 4px;
  text-decoration: none;
  font-size: 13px;
  transition: all 0.2s;
}

.tag-link:hover {
  background: var(--primary-color, #1890ff);
  color: white;
}

/* 封面图 */
.article-cover {
  width: 100%;
  max-height: 500px;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 40px;
}

.article-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 文章主体 */
.article-body {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 40px;
  margin-bottom: 60px;
}

/* 文章内容 */
.article-content {
  min-width: 0;
}

.markdown-body {
  color: var(--text-primary, #333333);
  line-height: 1.8;
}

/* 字体大小 */
.font-size-small .markdown-body {
  font-size: 14px;
}

.font-size-medium .markdown-body {
  font-size: 16px;
}

.font-size-large .markdown-body {
  font-size: 18px;
}

.markdown-body :deep(h1) {
  font-size: 2em;
  font-weight: 700;
  margin: 1.5em 0 0.8em;
  padding-bottom: 0.3em;
  border-bottom: 2px solid var(--border-color, #e0e0e0);
}

.markdown-body :deep(h2) {
  font-size: 1.5em;
  font-weight: 600;
  margin: 1.3em 0 0.7em;
}

.markdown-body :deep(h3) {
  font-size: 1.25em;
  font-weight: 600;
  margin: 1.2em 0 0.6em;
}

.markdown-body :deep(p) {
  margin: 1em 0;
}

.markdown-body :deep(strong) {
  font-weight: 600;
  color: var(--text-primary, #333333);
}

.markdown-body :deep(em) {
  font-style: italic;
}

/* 侧边栏 */
.article-sidebar {
  position: sticky;
  top: 80px;
  height: fit-content;
}

.sidebar-section {
  background: var(--bg-primary, #ffffff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 16px 0;
}

.font-size-control :deep(.ant-radio-group) {
  width: 100%;
}

.article-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 评论区 */
.comments-section {
  max-width: 800px;
  margin: 0 auto;
  padding-top: 40px;
  border-top: 2px solid var(--border-color, #e0e0e0);
}

.comments-section .section-title {
  font-size: 24px;
  margin-bottom: 24px;
}

/* 响应式 */
@media (max-width: 1024px) {
  .article-body {
    grid-template-columns: 1fr;
  }

  .article-sidebar {
    position: static;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }

  .sidebar-section {
    margin-bottom: 0;
  }
}

@media (max-width: 768px) {
  .article-title {
    font-size: 28px;
  }

  .article-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .meta-stats {
    width: 100%;
    justify-content: space-around;
  }

  .article-sidebar {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .article-title {
    font-size: 24px;
  }

  .article-taxonomy {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
