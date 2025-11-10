<template>
  <div class="guestbook-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">留言板</h1>
      <p class="page-description">欢迎在这里留下您的足迹</p>
    </div>

    <!-- 留言表单 -->
    <section class="message-form-section">
      <a-card title="发表留言" :bordered="false">
        <a-form
          :model="messageForm"
          :rules="formRules"
          layout="vertical"
          @finish="handleSubmit"
        >
          <!-- 匿名用户需要填写信息 -->
          <template v-if="!userStore.isAuthenticated">
            <a-row :gutter="16">
              <a-col :xs="24" :sm="12">
                <a-form-item label="昵称" name="name">
                  <a-input
                    v-model:value="messageForm.name"
                    placeholder="请输入您的昵称"
                    size="large"
                  />
                </a-form-item>
              </a-col>
              <a-col :xs="24" :sm="12">
                <a-form-item label="邮箱" name="email">
                  <a-input
                    v-model:value="messageForm.email"
                    placeholder="请输入您的邮箱"
                    size="large"
                  />
                </a-form-item>
              </a-col>
            </a-row>
          </template>

          <!-- 留言内容 -->
          <a-form-item label="留言内容" name="content">
            <a-textarea
              v-model:value="messageForm.content"
              placeholder="说点什么吧..."
              :rows="6"
              :maxlength="500"
              show-count
              size="large"
            />
          </a-form-item>

          <!-- 提交按钮 -->
          <a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              size="large"
              :loading="submitting"
            >
              发表留言
            </a-button>
          </a-form-item>
        </a-form>
      </a-card>
    </section>

    <!-- 留言列表 -->
    <section class="message-list-section">
      <h2 class="section-title">
        全部留言
        <span class="message-count">({{ total }})</span>
      </h2>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <a-spin size="large" tip="加载中..." />
      </div>

      <!-- 留言列表 -->
      <div v-else-if="messages.length > 0" class="message-list">
        <div v-for="message in messages" :key="message.id" class="message-item">
          <div class="message-header">
            <div class="author-info">
              <a-avatar :size="48" :src="message.author.avatar">
                {{ message.author.name[0] }}
              </a-avatar>
              <div class="author-details">
                <div class="author-name">{{ message.author.name }}</div>
                <div class="message-time">{{ formatDate(message.createdAt) }}</div>
              </div>
            </div>
          </div>
          
          <div class="message-content">
            {{ message.content }}
          </div>

          <!-- 管理员操作 -->
          <div v-if="userStore.isAdmin" class="message-actions">
            <a-button
              type="text"
              danger
              size="small"
              @click="handleDelete(message.id)"
            >
              删除
            </a-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <a-empty v-else description="还没有留言，快来抢沙发吧！" />

      <!-- 分页 -->
      <div v-if="total > pagination.pageSize" class="pagination-container">
        <a-pagination
          v-model:current="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="total"
          :show-size-changer="false"
          :show-total="(total) => `共 ${total} 条留言`"
          @change="handlePageChange"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message as antMessage } from 'ant-design-vue';
import { useUserStore } from '@/stores/user';
import { useSeo } from '@/composables/useSeo';
import { formatDate as formatDateUtil } from '@/utils/format';

// SEO 配置
useSeo({
  title: '留言板',
  description: '欢迎在留言板留下您的足迹，与博主和其他访客交流互动',
  keywords: '留言板,访客留言,博客留言,互动交流',
});

// Store
const userStore = useUserStore();

// 留言表单
const messageForm = reactive({
  name: '',
  email: '',
  content: '',
});

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度在 2 到 20 个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  content: [
    { required: true, message: '请输入留言内容', trigger: 'blur' },
    { min: 5, max: 500, message: '留言内容在 5 到 500 个字符', trigger: 'blur' },
  ],
};

// 留言数据
interface Message {
  id: string;
  content: string;
  author: {
    id?: string;
    name: string;
    email: string;
    avatar?: string;
    isAnonymous: boolean;
  };
  createdAt: Date;
}

const messages = ref<Message[]>([]);
const total = ref(0);
const loading = ref(false);
const submitting = ref(false);

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 10,
});

// 格式化日期
const formatDate = (date: Date) => {
  return formatDateUtil(date, 'YYYY-MM-DD HH:mm');
};

// 加载留言列表
const loadMessages = async () => {
  try {
    loading.value = true;

    // TODO: 调用留言列表 API
    // const response = await getMessageList({
    //   page: pagination.value.page,
    //   pageSize: pagination.value.pageSize,
    // });
    // messages.value = response.data.list;
    // total.value = response.data.total;

    // 使用模拟数据
    const mockMessages: Message[] = Array.from({ length: 15 }, (_, i) => ({
      id: String(i + 1),
      content: `这是第 ${i + 1} 条留言内容。感谢分享，写得很好！`,
      author: {
        id: i % 3 === 0 ? undefined : String(i),
        name: i % 3 === 0 ? `访客${i + 1}` : `用户${i + 1}`,
        email: `user${i + 1}@example.com`,
        avatar: i % 3 === 0 ? undefined : `https://via.placeholder.com/48`,
        isAnonymous: i % 3 === 0,
      },
      createdAt: new Date(Date.now() - i * 86400000),
    }));

    const start = (pagination.value.page - 1) * pagination.value.pageSize;
    const end = start + pagination.value.pageSize;
    messages.value = mockMessages.slice(start, end);
    total.value = mockMessages.length;
  } catch (error) {
    console.error('加载留言列表失败:', error);
    antMessage.error('加载留言列表失败');
  } finally {
    loading.value = false;
  }
};

// 提交留言
const handleSubmit = async () => {
  try {
    submitting.value = true;

    // TODO: 调用发表留言 API
    // await createMessage({
    //   name: userStore.isAuthenticated ? userStore.currentUser?.nickname : messageForm.name,
    //   email: userStore.isAuthenticated ? userStore.currentUser?.email : messageForm.email,
    //   content: messageForm.content,
    // });

    antMessage.success('留言发表成功');

    // 重置表单
    messageForm.content = '';
    if (!userStore.isAuthenticated) {
      messageForm.name = '';
      messageForm.email = '';
    }

    // 重新加载留言列表
    pagination.value.page = 1;
    await loadMessages();
  } catch (error) {
    console.error('发表留言失败:', error);
    antMessage.error('发表留言失败');
  } finally {
    submitting.value = false;
  }
};

// 删除留言
const handleDelete = async (id: string) => {
  try {
    // TODO: 调用删除留言 API
    // await deleteMessage(id);

    antMessage.success('删除成功');
    await loadMessages();
  } catch (error) {
    console.error('删除留言失败:', error);
    antMessage.error('删除留言失败');
  }
};

// 页码变化处理
const handlePageChange = (page: number) => {
  pagination.value.page = page;
  loadMessages();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 组件挂载时加载数据
onMounted(() => {
  loadMessages();
});
</script>

<style scoped>
.guestbook-page {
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

/* 留言表单区域 */
.message-form-section {
  margin-bottom: 40px;
}

/* 留言列表区域 */
.message-list-section {
  background: var(--bg-primary, #ffffff);
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 24px 0;
}

.message-count {
  font-size: 16px;
  color: var(--text-secondary, #999999);
  font-weight: normal;
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

/* 留言列表 */
.message-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 留言项 */
.message-item {
  padding: 20px;
  background: var(--bg-secondary, #f5f5f5);
  border-radius: 8px;
  transition: all 0.2s;
}

.message-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.author-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #333333);
}

.message-time {
  font-size: 13px;
  color: var(--text-secondary, #999999);
}

.message-content {
  font-size: 15px;
  color: var(--text-primary, #333333);
  line-height: 1.8;
  white-space: pre-wrap;
  word-break: break-word;
}

.message-actions {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color, #e0e0e0);
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: center;
  padding-top: 32px;
  margin-top: 32px;
  border-top: 1px solid var(--border-color, #e0e0e0);
}

/* 响应式 */
@media (max-width: 768px) {
  .page-title {
    font-size: 28px;
  }

  .message-list-section {
    padding: 24px;
  }

  .message-item {
    padding: 16px;
  }

  .author-info {
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .message-list-section {
    padding: 16px;
  }
}
</style>
