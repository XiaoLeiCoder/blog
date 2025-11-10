<template>
  <div class="comment-form">
    <h4 class="form-title">
      {{ replyTo ? `回复 @${replyTo.author.name}` : '发表评论' }}
    </h4>

    <a-form
      :model="formData"
      :rules="rules"
      @finish="handleSubmit"
    >
      <!-- 匿名用户信息 -->
      <template v-if="!userStore.isAuthenticated">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12">
            <a-form-item name="name" label="昵称">
              <a-input
                v-model:value="formData.name"
                placeholder="请输入昵称"
                :maxlength="20"
              />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12">
            <a-form-item name="email" label="邮箱">
              <a-input
                v-model:value="formData.email"
                placeholder="请输入邮箱（不会公开）"
                type="email"
              />
            </a-form-item>
          </a-col>
        </a-row>
      </template>

      <!-- 评论内容 -->
      <a-form-item name="content">
        <a-textarea
          v-model:value="formData.content"
          placeholder="说点什么吧..."
          :rows="4"
          :maxlength="500"
          show-count
        />
      </a-form-item>

      <!-- 操作按钮 -->
      <a-form-item>
        <div class="form-actions">
          <a-button 
            v-if="replyTo" 
            @click="handleCancel"
          >
            取消回复
          </a-button>
          <a-button 
            type="primary" 
            html-type="submit"
            :loading="submitting"
          >
            {{ submitting ? '提交中...' : '发表评论' }}
          </a-button>
        </div>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { message } from 'ant-design-vue';
import type { Comment } from '@/types';
import { useUserStore } from '@/stores/user';
import { validateEmail } from '@/utils/validate';

// Props
interface Props {
  articleId: string;
  replyTo?: Comment;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  submit: [data: CommentFormData];
  cancel: [];
}>();

// Stores
const userStore = useUserStore();

// 表单数据接口
interface CommentFormData {
  name: string;
  email: string;
  content: string;
}

// 表单数据
const formData = reactive<CommentFormData>({
  name: '',
  email: '',
  content: '',
});

// 提交状态
const submitting = ref(false);

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度为 2-20 个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { 
      validator: (_rule: any, value: string) => {
        if (!value) return Promise.reject('请输入邮箱');
        if (!validateEmail(value)) return Promise.reject('请输入有效的邮箱地址');
        return Promise.resolve();
      },
      trigger: 'blur',
    },
  ],
  content: [
    { required: true, message: '请输入评论内容', trigger: 'blur' },
    { min: 5, max: 500, message: '评论内容长度为 5-500 个字符', trigger: 'blur' },
  ],
};

// 提交评论
const handleSubmit = async () => {
  submitting.value = true;
  
  try {
    // 构建评论数据
    const commentData: any = {
      articleId: props.articleId,
      content: formData.content.trim(),
    };

    // 如果是回复评论
    if (props.replyTo) {
      commentData.parentId = props.replyTo.id;
    }

    // 如果是匿名用户
    if (!userStore.isAuthenticated) {
      commentData.author = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        isAnonymous: true,
      };
    } else {
      commentData.author = {
        id: userStore.currentUser?.id,
        name: userStore.currentUser?.nickname,
        email: userStore.currentUser?.email,
        avatar: userStore.currentUser?.avatar,
        isAnonymous: false,
      };
    }

    // TODO: 调用评论 API
    // await commentApi.create(commentData);

    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 1000));

    message.success('评论发表成功！');
    
    // 触发提交事件
    emit('submit', commentData);

    // 重置表单
    resetForm();
  } catch (error) {
    console.error('发表评论失败:', error);
    message.error('发表评论失败，请稍后重试');
  } finally {
    submitting.value = false;
  }
};

// 取消回复
const handleCancel = () => {
  emit('cancel');
  resetForm();
};

// 重置表单
const resetForm = () => {
  formData.content = '';
  if (!userStore.isAuthenticated) {
    formData.name = '';
    formData.email = '';
  }
};

// 监听回复对象变化
watch(() => props.replyTo, (newReplyTo) => {
  if (newReplyTo) {
    // 聚焦到评论输入框
    setTimeout(() => {
      const textarea = document.querySelector('.comment-form textarea') as HTMLTextAreaElement;
      if (textarea) {
        textarea.focus();
      }
    }, 100);
  }
});
</script>

<style scoped>
.comment-form {
  background: var(--bg-primary, #ffffff);
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 32px;
}

.form-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0 0 20px 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 响应式 */
@media (max-width: 768px) {
  .comment-form {
    padding: 16px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>
