<template>
  <div class="not-found-page">
    <div class="not-found-container">
      <div class="error-illustration">
        <div class="error-code">404</div>
        <div class="error-icon">🔍</div>
      </div>
      <h1 class="error-title">页面未找到</h1>
      <p class="error-description">抱歉，您访问的页面不存在或已被删除</p>
      <p class="error-path" v-if="currentPath">当前路径: {{ currentPath }}</p>
      <div class="error-actions">
        <a-button type="primary" size="large" @click="goHome">
          <template #icon>
            <HomeOutlined />
          </template>
          返回首页
        </a-button>
        <a-button size="large" @click="goBack">
          <template #icon>
            <RollbackOutlined />
          </template>
          返回上一页
        </a-button>
      </div>
      <div class="error-suggestions">
        <h3>您可能想访问：</h3>
        <ul>
          <li><router-link to="/">首页</router-link></li>
          <li><router-link to="/articles">文章列表</router-link></li>
          <li><router-link to="/categories">分类</router-link></li>
          <li><router-link to="/tags">标签</router-link></li>
          <li><router-link to="/about">关于</router-link></li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { HomeOutlined, RollbackOutlined } from '@ant-design/icons-vue';

const router = useRouter();
const route = useRoute();
const currentPath = ref('');

onMounted(() => {
  currentPath.value = route.path;
});

const goHome = () => {
  router.push('/');
};

const goBack = () => {
  router.back();
};
</script>

<style scoped>
.not-found-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary, #f5f5f5);
  padding: 20px;
}

.not-found-container {
  text-align: center;
  padding: 60px 40px;
  max-width: 600px;
  width: 100%;
}

.error-illustration {
  position: relative;
  margin-bottom: 32px;
}

.error-code {
  font-size: 120px;
  font-weight: 700;
  color: var(--primary-color, #1890ff);
  line-height: 1;
  opacity: 0.2;
}

.error-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 64px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translate(-50%, -50%);
  }
  50% {
    transform: translate(-50%, -60%);
  }
}

.error-title {
  font-size: 32px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 16px 0;
}

.error-description {
  font-size: 16px;
  color: var(--text-secondary, #666666);
  margin: 0 0 12px 0;
}

.error-path {
  font-size: 14px;
  color: var(--text-secondary, #999999);
  font-family: monospace;
  margin: 0 0 32px 0;
  padding: 8px 16px;
  background: var(--bg-primary, #ffffff);
  border-radius: 4px;
  display: inline-block;
}

.error-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 48px;
}

.error-suggestions {
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--border-color, #e0e0e0);
}

.error-suggestions h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 16px 0;
}

.error-suggestions ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}

.error-suggestions li {
  margin: 0;
}

.error-suggestions a {
  display: inline-block;
  padding: 8px 16px;
  background: var(--bg-primary, #ffffff);
  color: var(--primary-color, #1890ff);
  border-radius: 4px;
  text-decoration: none;
  transition: all 0.3s;
  border: 1px solid var(--border-color, #e0e0e0);
}

.error-suggestions a:hover {
  background: var(--primary-color, #1890ff);
  color: #ffffff;
  border-color: var(--primary-color, #1890ff);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(24, 144, 255, 0.2);
}

@media (max-width: 768px) {
  .not-found-container {
    padding: 40px 20px;
  }

  .error-code {
    font-size: 80px;
  }

  .error-icon {
    font-size: 48px;
  }

  .error-title {
    font-size: 24px;
  }

  .error-description {
    font-size: 14px;
  }

  .error-actions {
    flex-direction: column;
    gap: 12px;
  }

  .error-actions button {
    width: 100%;
  }

  .error-suggestions ul {
    flex-direction: column;
    align-items: stretch;
  }

  .error-suggestions a {
    display: block;
    text-align: center;
  }
}

/* 深色模式 */
[data-theme='dark'] .not-found-page {
  background: var(--bg-secondary, #2a2a2a);
}

[data-theme='dark'] .error-title {
  color: var(--text-primary, #e0e0e0);
}

[data-theme='dark'] .error-description {
  color: var(--text-secondary, #a0a0a0);
}

[data-theme='dark'] .error-path {
  background: var(--bg-primary, #1a1a1a);
  color: var(--text-secondary, #a0a0a0);
}

[data-theme='dark'] .error-suggestions h3 {
  color: var(--text-primary, #e0e0e0);
}

[data-theme='dark'] .error-suggestions a {
  background: var(--bg-primary, #1a1a1a);
  border-color: var(--border-color, #404040);
}

[data-theme='dark'] .error-suggestions a:hover {
  background: var(--primary-color, #40a9ff);
  border-color: var(--primary-color, #40a9ff);
}
</style>
