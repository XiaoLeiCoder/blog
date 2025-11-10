<template>
  <aside class="sidebar" :class="`sidebar-${position}`">
    <!-- 博主信息卡片 -->
    <a-card class="sidebar-card author-card" :bordered="false">
      <div class="author-info">
        <a-avatar :size="80" :src="authorInfo.avatar" class="author-avatar">
          {{ authorInfo.nickname[0] }}
        </a-avatar>
        <h3 class="author-name">{{ authorInfo.nickname }}</h3>
        <p class="author-bio">{{ authorInfo.bio }}</p>
        <div class="author-social">
          <a 
            v-if="authorInfo.socialLinks?.github" 
            :href="authorInfo.socialLinks.github"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link"
            title="GitHub"
          >
            <span>🔗</span>
          </a>
          <a 
            v-if="authorInfo.socialLinks?.twitter" 
            :href="authorInfo.socialLinks.twitter"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link"
            title="Twitter"
          >
            <span>🐦</span>
          </a>
          <a 
            v-if="authorInfo.socialLinks?.email" 
            :href="`mailto:${authorInfo.socialLinks.email}`"
            class="social-link"
            title="Email"
          >
            <span>📧</span>
          </a>
        </div>
      </div>
    </a-card>

    <!-- 热门文章 -->
    <a-card class="sidebar-card" title="热门文章" :bordered="false">
      <div class="hot-articles">
        <router-link
          v-for="(article, index) in hotArticles"
          :key="article.id"
          :to="`/articles/${article.id}`"
          class="hot-article-item"
        >
          <span class="article-rank">{{ index + 1 }}</span>
          <span class="article-title">{{ article.title }}</span>
          <span class="article-views">{{ article.viewCount }} 阅读</span>
        </router-link>
        <a-empty v-if="hotArticles.length === 0" :image="simpleImage" description="暂无热门文章" />
      </div>
    </a-card>

    <!-- 分类列表 -->
    <a-card class="sidebar-card" title="文章分类" :bordered="false">
      <div class="categories">
        <router-link
          v-for="category in categories"
          :key="category.id"
          :to="`/categories/${category.id}`"
          class="category-item"
        >
          <span class="category-icon">{{ category.icon || '📁' }}</span>
          <span class="category-name">{{ category.name }}</span>
          <span class="category-count">{{ category.articleCount }}</span>
        </router-link>
        <a-empty v-if="categories.length === 0" :image="simpleImage" description="暂无分类" />
      </div>
    </a-card>

    <!-- 标签云 -->
    <a-card class="sidebar-card" title="标签云" :bordered="false">
      <div class="tag-cloud">
        <router-link
          v-for="tag in tags"
          :key="tag.id"
          :to="`/tags/${tag.id}`"
          class="tag-item"
          :style="{ 
            fontSize: getTagSize(tag.articleCount),
            color: tag.color || '#1890ff'
          }"
        >
          {{ tag.name }}
        </router-link>
        <a-empty v-if="tags.length === 0" :image="simpleImage" description="暂无标签" />
      </div>
    </a-card>

    <!-- 友情链接 -->
    <a-card class="sidebar-card" title="友情链接" :bordered="false">
      <div class="friend-links">
        <a
          v-for="link in friendLinks"
          :key="link.id"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          class="friend-link-item"
          :title="link.description"
        >
          <img v-if="link.logo" :src="link.logo" :alt="link.name" class="link-logo" />
          <span class="link-name">{{ link.name }}</span>
        </a>
        <a-empty v-if="friendLinks.length === 0" :image="simpleImage" description="暂无友情链接" />
      </div>
    </a-card>

    <!-- 广告位 -->
    <a-card v-if="showAds" class="sidebar-card ad-card" :bordered="false">
      <div class="ad-content">
        <p class="ad-label">广告位</p>
        <div class="ad-placeholder">
          <p>这里可以放置广告内容</p>
        </div>
      </div>
    </a-card>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Empty } from 'ant-design-vue';
import type { Article, Category, Tag, FriendLink, User } from '@/types';

// Props
interface Props {
  position?: 'left' | 'right';
  showAds?: boolean;
}

withDefaults(defineProps<Props>(), {
  position: 'right',
  showAds: true,
});

const simpleImage = Empty.PRESENTED_IMAGE_SIMPLE;

// 博主信息（实际应该从 API 获取）
const authorInfo = ref<User>({
  id: '1',
  username: 'admin',
  email: 'admin@example.com',
  password: '',
  nickname: '博主昵称',
  avatar: '',
  bio: '这是一段简短的个人简介，介绍博主的背景和兴趣。',
  role: 'admin',
  socialLinks: {
    github: 'https://github.com',
    twitter: 'https://twitter.com',
    email: 'admin@example.com',
  },
  createdAt: new Date(),
  updatedAt: new Date(),
});

// 热门文章（实际应该从 API 获取）
const hotArticles = ref<Article[]>([
  {
    id: '1',
    title: 'Vue 3 Composition API 完全指南',
    content: '',
    summary: '',
    author: { id: '1', name: '博主', avatar: '' },
    categoryId: '1',
    category: { id: '1', name: '前端开发', slug: 'frontend', articleCount: 10, createdAt: new Date() },
    tags: [],
    status: 'published',
    viewCount: 1250,
    likeCount: 45,
    commentCount: 12,
    seo: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    title: 'TypeScript 高级类型技巧',
    content: '',
    summary: '',
    author: { id: '1', name: '博主', avatar: '' },
    categoryId: '1',
    category: { id: '1', name: '前端开发', slug: 'frontend', articleCount: 10, createdAt: new Date() },
    tags: [],
    status: 'published',
    viewCount: 980,
    likeCount: 38,
    commentCount: 8,
    seo: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    title: 'Vite 构建优化实践',
    content: '',
    summary: '',
    author: { id: '1', name: '博主', avatar: '' },
    categoryId: '1',
    category: { id: '1', name: '前端开发', slug: 'frontend', articleCount: 10, createdAt: new Date() },
    tags: [],
    status: 'published',
    viewCount: 756,
    likeCount: 29,
    commentCount: 5,
    seo: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]);

// 分类列表（实际应该从 API 获取）
const categories = ref<Category[]>([
  { id: '1', name: '前端开发', slug: 'frontend', icon: '💻', articleCount: 25, createdAt: new Date() },
  { id: '2', name: '后端开发', slug: 'backend', icon: '⚙️', articleCount: 18, createdAt: new Date() },
  { id: '3', name: '数据库', slug: 'database', icon: '🗄️', articleCount: 12, createdAt: new Date() },
  { id: '4', name: '算法', slug: 'algorithm', icon: '🧮', articleCount: 15, createdAt: new Date() },
  { id: '5', name: '工具分享', slug: 'tools', icon: '🔧', articleCount: 8, createdAt: new Date() },
]);

// 标签列表（实际应该从 API 获取）
const tags = ref<Tag[]>([
  { id: '1', name: 'Vue', slug: 'vue', color: '#42b883', articleCount: 20, createdAt: new Date() },
  { id: '2', name: 'TypeScript', slug: 'typescript', color: '#3178c6', articleCount: 18, createdAt: new Date() },
  { id: '3', name: 'JavaScript', slug: 'javascript', color: '#f7df1e', articleCount: 25, createdAt: new Date() },
  { id: '4', name: 'React', slug: 'react', color: '#61dafb', articleCount: 15, createdAt: new Date() },
  { id: '5', name: 'Node.js', slug: 'nodejs', color: '#339933', articleCount: 12, createdAt: new Date() },
  { id: '6', name: 'CSS', slug: 'css', color: '#1572b6', articleCount: 10, createdAt: new Date() },
  { id: '7', name: 'Webpack', slug: 'webpack', color: '#8dd6f9', articleCount: 8, createdAt: new Date() },
  { id: '8', name: 'Vite', slug: 'vite', color: '#646cff', articleCount: 6, createdAt: new Date() },
]);

// 友情链接（实际应该从 API 获取）
const friendLinks = ref<FriendLink[]>([
  {
    id: '1',
    name: 'Vue.js 官网',
    url: 'https://vuejs.org',
    description: 'The Progressive JavaScript Framework',
    status: 'active',
    order: 1,
    createdAt: new Date(),
  },
  {
    id: '2',
    name: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    description: 'Resources for developers, by developers',
    status: 'active',
    order: 2,
    createdAt: new Date(),
  },
  {
    id: '3',
    name: 'GitHub',
    url: 'https://github.com',
    description: 'Where the world builds software',
    status: 'active',
    order: 3,
    createdAt: new Date(),
  },
]);

// 根据文章数量计算标签字体大小
const getTagSize = (count: number): string => {
  if (count >= 20) return '18px';
  if (count >= 15) return '16px';
  if (count >= 10) return '14px';
  return '12px';
};

// TODO: 从 API 加载数据
// const loadSidebarData = async () => {
//   try {
//     // 加载热门文章
//     // 加载分类
//     // 加载标签
//     // 加载友情链接
//   } catch (error) {
//     console.error('加载侧边栏数据失败:', error);
//   }
// };

// onMounted(() => {
//   loadSidebarData();
// });
</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.sidebar-card {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 博主信息卡片 */
.author-card {
  text-align: center;
}

.author-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 32px;
  font-weight: bold;
}

.author-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0;
}

.author-bio {
  font-size: 14px;
  color: var(--text-secondary, #666666);
  margin: 0;
  line-height: 1.6;
}

.author-social {
  display: flex;
  gap: 12px;
}

.social-link {
  font-size: 24px;
  text-decoration: none;
  transition: transform 0.2s;
}

.social-link:hover {
  transform: scale(1.2);
}

/* 热门文章 */
.hot-articles {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hot-article-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 4px;
  text-decoration: none;
  transition: background 0.2s;
}

.hot-article-item:hover {
  background: var(--bg-secondary, #f5f5f5);
}

.article-rank {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary-color, #1890ff);
  color: white;
  border-radius: 50%;
  font-size: 12px;
  font-weight: bold;
}

.article-title {
  flex: 1;
  color: var(--text-primary, #333333);
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-views {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-secondary, #999999);
}

/* 分类列表 */
.categories {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  text-decoration: none;
  transition: background 0.2s;
}

.category-item:hover {
  background: var(--bg-secondary, #f5f5f5);
}

.category-icon {
  font-size: 18px;
}

.category-name {
  flex: 1;
  color: var(--text-primary, #333333);
  font-size: 14px;
}

.category-count {
  flex-shrink: 0;
  padding: 2px 8px;
  background: var(--bg-secondary, #f5f5f5);
  color: var(--text-secondary, #666666);
  border-radius: 12px;
  font-size: 12px;
}

/* 标签云 */
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 8px 0;
}

.tag-item {
  text-decoration: none;
  transition: all 0.2s;
  font-weight: 500;
}

.tag-item:hover {
  transform: scale(1.1);
  opacity: 0.8;
}

/* 友情链接 */
.friend-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.friend-link-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  text-decoration: none;
  color: var(--text-primary, #333333);
  transition: background 0.2s;
}

.friend-link-item:hover {
  background: var(--bg-secondary, #f5f5f5);
}

.link-logo {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

.link-name {
  font-size: 14px;
}

/* 广告位 */
.ad-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.ad-content {
  text-align: center;
}

.ad-label {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 8px;
}

.ad-placeholder {
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  border: 2px dashed rgba(255, 255, 255, 0.3);
}

/* 响应式 */
@media (max-width: 1024px) {
  .sidebar {
    display: none;
  }
}
</style>
