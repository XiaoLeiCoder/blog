<template>
  <footer class="footer">
    <div class="footer-container">
      <!-- 友情链接 -->
      <div v-if="friendLinks.length > 0" class="footer-section">
        <h3 class="section-title">友情链接</h3>
        <div class="friend-links">
          <a 
            v-for="link in friendLinks" 
            :key="link.id"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            class="friend-link"
            :title="link.description"
          >
            {{ link.name }}
          </a>
        </div>
      </div>

      <!-- 分隔线 -->
      <a-divider v-if="friendLinks.length > 0" />

      <!-- 版权信息 -->
      <div class="footer-copyright">
        <p class="copyright-text">
          © {{ currentYear }} {{ siteName }}. All rights reserved.
        </p>
        <p class="copyright-info">
          <span>Powered by Vue 3 + TypeScript</span>
          <span class="separator">|</span>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <span class="separator">|</span>
          <a href="/about">关于我们</a>
        </p>
        <p v-if="icp" class="icp-info">
          <a :href="icpLink" target="_blank" rel="noopener noreferrer">
            {{ icp }}
          </a>
        </p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { FriendLink } from '@/types';

// Props
interface Props {
  siteName?: string;
  icp?: string;
  icpLink?: string;
}

const props = withDefaults(defineProps<Props>(), {
  siteName: '我的博客',
  icp: '',
  icpLink: 'https://beian.miit.gov.cn/',
});

// 当前年份
const currentYear = computed(() => new Date().getFullYear());

// 友情链接（实际应该从 API 获取）
const friendLinks = ref<FriendLink[]>([
  {
    id: '1',
    name: 'Vue.js',
    url: 'https://vuejs.org',
    description: 'The Progressive JavaScript Framework',
    status: 'active',
    order: 1,
    createdAt: new Date(),
  },
  {
    id: '2',
    name: 'TypeScript',
    url: 'https://www.typescriptlang.org',
    description: 'TypeScript is JavaScript with syntax for types',
    status: 'active',
    order: 2,
    createdAt: new Date(),
  },
  {
    id: '3',
    name: 'Vite',
    url: 'https://vitejs.dev',
    description: 'Next Generation Frontend Tooling',
    status: 'active',
    order: 3,
    createdAt: new Date(),
  },
  {
    id: '4',
    name: 'Ant Design Vue',
    url: 'https://antdv.com',
    description: 'An enterprise-class UI components based on Ant Design and Vue',
    status: 'active',
    order: 4,
    createdAt: new Date(),
  },
]);

// TODO: 从 API 加载友情链接
// const loadFriendLinks = async () => {
//   try {
//     const response = await friendLinkApi.getList({ status: 'active' });
//     friendLinks.value = response.data;
//   } catch (error) {
//     console.error('加载友情链接失败:', error);
//   }
// };

// onMounted(() => {
//   loadFriendLinks();
// });
</script>

<style scoped>
.footer {
  background: var(--bg-secondary, #f5f5f5);
  border-top: 1px solid var(--border-color, #e0e0e0);
  padding: 40px 0 20px;
  margin-top: 60px;
}

.footer-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 友情链接区域 */
.footer-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin-bottom: 16px;
}

.friend-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.friend-link {
  color: var(--text-secondary, #666666);
  text-decoration: none;
  transition: color 0.2s;
  font-size: 14px;
}

.friend-link:hover {
  color: var(--primary-color, #1890ff);
}

/* 版权信息 */
.footer-copyright {
  text-align: center;
  color: var(--text-secondary, #666666);
  font-size: 14px;
}

.copyright-text {
  margin-bottom: 8px;
}

.copyright-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 8px;
}

.copyright-info a {
  color: var(--text-secondary, #666666);
  text-decoration: none;
  transition: color 0.2s;
}

.copyright-info a:hover {
  color: var(--primary-color, #1890ff);
}

.separator {
  color: var(--border-color, #e0e0e0);
}

.icp-info {
  font-size: 12px;
  color: var(--text-secondary, #999999);
}

.icp-info a {
  color: inherit;
  text-decoration: none;
}

.icp-info a:hover {
  color: var(--primary-color, #1890ff);
}

/* 响应式 */
@media (max-width: 768px) {
  .footer {
    padding: 30px 0 15px;
    margin-top: 40px;
  }

  .footer-container {
    padding: 0 16px;
  }

  .friend-links {
    gap: 12px;
  }

  .copyright-info {
    flex-direction: column;
    gap: 4px;
  }

  .separator {
    display: none;
  }
}
</style>
