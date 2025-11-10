<template>
  <div class="tag-page">
    <div class="page-header">
      <h1 class="page-title">标签云</h1>
      <p class="page-description">按标签浏览文章</p>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- 标签云 -->
    <div v-else-if="tags.length > 0" class="tag-cloud">
      <router-link
        v-for="tag in tags"
        :key="tag.id"
        :to="`/tags/${tag.id}`"
        class="tag-item"
        :style="getTagStyle(tag)"
      >
        <span class="tag-name">#{{ tag.name }}</span>
        <span class="tag-count">{{ tag.articleCount }}</span>
      </router-link>
    </div>

    <!-- 空状态 -->
    <a-empty v-else description="暂无标签" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useSeo } from '@/composables/useSeo';
import type { Tag } from '@/types';
import { getTagList } from '@/api/tag';

// SEO 配置
useSeo({
  title: '标签云',
  description: '按标签浏览博客文章，快速找到感兴趣的技术主题',
  keywords: '标签云,文章标签,技术标签,博客标签',
});

// 标签列表
const tags = ref<Tag[]>([]);
const loading = ref(false);

// 加载标签列表
const loadTags = async () => {
  try {
    loading.value = true;
    const response = await getTagList();
    tags.value = response.data || [];
  } catch (error) {
    console.error('加载标签列表失败:', error);
    // 使用模拟数据
    tags.value = [
      {
        id: '1',
        name: 'Vue',
        slug: 'vue',
        color: '#42b883',
        articleCount: 12,
        createdAt: new Date(),
      },
      {
        id: '2',
        name: 'TypeScript',
        slug: 'typescript',
        color: '#3178c6',
        articleCount: 8,
        createdAt: new Date(),
      },
      {
        id: '3',
        name: 'JavaScript',
        slug: 'javascript',
        color: '#f7df1e',
        articleCount: 15,
        createdAt: new Date(),
      },
      {
        id: '4',
        name: 'CSS',
        slug: 'css',
        color: '#1572b6',
        articleCount: 6,
        createdAt: new Date(),
      },
      {
        id: '5',
        name: 'Node.js',
        slug: 'nodejs',
        color: '#339933',
        articleCount: 10,
        createdAt: new Date(),
      },
      {
        id: '6',
        name: 'React',
        slug: 'react',
        color: '#61dafb',
        articleCount: 7,
        createdAt: new Date(),
      },
      {
        id: '7',
        name: 'Python',
        slug: 'python',
        color: '#3776ab',
        articleCount: 9,
        createdAt: new Date(),
      },
      {
        id: '8',
        name: 'Docker',
        slug: 'docker',
        color: '#2496ed',
        articleCount: 5,
        createdAt: new Date(),
      },
    ];
  } finally {
    loading.value = false;
  }
};

// 获取标签样式（根据文章数量调整大小）
const getTagStyle = (tag: Tag) => {
  const minSize = 14;
  const maxSize = 32;
  const minCount = Math.min(...tags.value.map(t => t.articleCount));
  const maxCount = Math.max(...tags.value.map(t => t.articleCount));
  
  let fontSize = minSize;
  if (maxCount > minCount) {
    fontSize = minSize + ((tag.articleCount - minCount) / (maxCount - minCount)) * (maxSize - minSize);
  }
  
  return {
    fontSize: `${fontSize}px`,
    color: tag.color || '#1890ff',
  };
};

// 组件挂载时加载数据
onMounted(() => {
  loadTags();
});
</script>

<style scoped>
.tag-page {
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

/* 标签云 */
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 40px;
  background: var(--bg-secondary, #f5f5f5);
  border-radius: 12px;
  min-height: 400px;
}

/* 标签项 */
.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--bg-primary, #ffffff);
  border: 2px solid currentColor;
  border-radius: 20px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  cursor: pointer;
  opacity: 0.8;
}

.tag-item:hover {
  opacity: 1;
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.tag-name {
  color: inherit;
}

.tag-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: currentColor;
  color: white;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

/* 响应式 */
@media (max-width: 768px) {
  .page-title {
    font-size: 28px;
  }

  .tag-cloud {
    padding: 24px;
    gap: 12px;
  }

  .tag-item {
    padding: 6px 12px;
  }
}
</style>
