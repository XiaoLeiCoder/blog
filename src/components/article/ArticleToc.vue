<template>
  <div v-if="tocItems.length > 0" class="article-toc" :class="{ 'toc-fixed': fixed }">
    <div class="toc-header">
      <h4 class="toc-title">目录</h4>
    </div>
    <nav class="toc-nav">
      <a
        v-for="item in tocItems"
        :key="item.id"
        :href="`#${item.id}`"
        class="toc-item"
        :class="{
          'toc-item-active': activeId === item.id,
          [`toc-level-${item.level}`]: true
        }"
        @click.prevent="scrollToHeading(item.id)"
      >
        {{ item.text }}
      </a>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';

// Props
interface Props {
  content: string;
  fixed?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  fixed: true,
});

// 目录项接口
interface TocItem {
  id: string;
  text: string;
  level: number;
}

// 目录项列表
const tocItems = ref<TocItem[]>([]);

// 当前激活的标题 ID
const activeId = ref<string>('');

// 解析 Markdown 内容生成目录
const parseToc = (content: string): TocItem[] => {
  const items: TocItem[] = [];
  
  // 匹配 Markdown 标题（# ## ### 等）
  const headingRegex = /^(#{1,6})\s+(.+)$/gm;
  let match;
  let index = 0;

  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length; // # 的数量表示标题级别
    const text = match[2].trim();
    const id = `heading-${index++}`;

    items.push({
      id,
      text,
      level,
    });
  }

  return items;
};

// 滚动到指定标题
const scrollToHeading = (id: string) => {
  const element = document.getElementById(id);
  if (element) {
    const offset = 80; // 顶部导航栏高度
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    });

    // 更新激活状态
    activeId.value = id;
  }
};

// 监听滚动事件，高亮当前位置
const handleScroll = () => {
  const scrollPosition = window.scrollY + 100;

  // 找到当前滚动位置对应的标题
  for (let i = tocItems.value.length - 1; i >= 0; i--) {
    const item = tocItems.value[i];
    const element = document.getElementById(item.id);
    
    if (element) {
      const elementTop = element.offsetTop;
      
      if (scrollPosition >= elementTop) {
        activeId.value = item.id;
        break;
      }
    }
  }
};

// 为内容中的标题添加 ID
const addHeadingIds = () => {
  const contentElement = document.querySelector('.article-content');
  if (!contentElement) return;

  const headings = contentElement.querySelectorAll('h1, h2, h3, h4, h5, h6');
  headings.forEach((heading, index) => {
    if (!heading.id) {
      heading.id = `heading-${index}`;
    }
  });
};

// 监听 content 变化
watch(() => props.content, (newContent) => {
  if (newContent) {
    tocItems.value = parseToc(newContent);
    
    // 等待 DOM 更新后添加 ID
    setTimeout(() => {
      addHeadingIds();
    }, 100);
  }
}, { immediate: true });

// 生命周期
onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  addHeadingIds();
  handleScroll(); // 初始化激活状态
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped>
.article-toc {
  background: var(--bg-primary, #ffffff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  padding: 16px;
  max-height: calc(100vh - 120px);
  overflow-y: auto;
}

.toc-fixed {
  position: sticky;
  top: 80px;
}

.toc-header {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.toc-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0;
}

.toc-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.toc-item {
  display: block;
  padding: 6px 12px;
  color: var(--text-secondary, #666666);
  text-decoration: none;
  font-size: 14px;
  line-height: 1.5;
  border-radius: 4px;
  transition: all 0.2s;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toc-item:hover {
  color: var(--primary-color, #1890ff);
  background: rgba(24, 144, 255, 0.05);
}

.toc-item-active {
  color: var(--primary-color, #1890ff);
  background: rgba(24, 144, 255, 0.1);
  font-weight: 500;
}

/* 不同级别的标题缩进 */
.toc-level-1 {
  padding-left: 12px;
}

.toc-level-2 {
  padding-left: 24px;
  font-size: 13px;
}

.toc-level-3 {
  padding-left: 36px;
  font-size: 13px;
}

.toc-level-4 {
  padding-left: 48px;
  font-size: 12px;
}

.toc-level-5 {
  padding-left: 60px;
  font-size: 12px;
}

.toc-level-6 {
  padding-left: 72px;
  font-size: 12px;
}

/* 滚动条样式 */
.article-toc::-webkit-scrollbar {
  width: 6px;
}

.article-toc::-webkit-scrollbar-track {
  background: transparent;
}

.article-toc::-webkit-scrollbar-thumb {
  background: var(--border-color, #e0e0e0);
  border-radius: 3px;
}

.article-toc::-webkit-scrollbar-thumb:hover {
  background: var(--text-secondary, #999999);
}

/* 响应式 */
@media (max-width: 1024px) {
  .article-toc {
    display: none;
  }
}
</style>
