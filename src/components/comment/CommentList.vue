<template>
  <div class="comment-list">
    <!-- 评论标题 -->
    <div class="comment-header">
      <h3 class="comment-title">
        评论 <span class="comment-count">({{ total }})</span>
      </h3>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="comment-loading">
      <a-spin tip="加载评论中..." />
    </div>

    <!-- 评论列表 -->
    <div v-else-if="comments.length > 0" class="comment-items">
      <div 
        v-for="comment in comments" 
        :key="comment.id"
        class="comment-item"
      >
        <!-- 评论者头像 -->
        <div class="comment-avatar">
          <a-avatar :size="40" :src="comment.author.avatar">
            {{ comment.author.name[0] }}
          </a-avatar>
        </div>

        <!-- 评论内容 -->
        <div class="comment-content">
          <!-- 评论者信息 -->
          <div class="comment-author">
            <span class="author-name">{{ comment.author.name }}</span>
            <span v-if="comment.author.isAnonymous" class="author-badge">游客</span>
            <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
          </div>

          <!-- 评论文本 -->
          <div class="comment-text">{{ comment.content }}</div>

          <!-- 评论操作 -->
          <div class="comment-actions">
            <a-button type="text" size="small" @click="handleReply(comment)">
              回复
            </a-button>
            <a-button 
              v-if="canDelete(comment)" 
              type="text" 
              size="small" 
              danger
              @click="handleDelete(comment.id)"
            >
              删除
            </a-button>
          </div>

          <!-- 子评论（回复） -->
          <div v-if="comment.replies && comment.replies.length > 0" class="comment-replies">
            <div 
              v-for="reply in comment.replies" 
              :key="reply.id"
              class="comment-item comment-reply"
            >
              <div class="comment-avatar">
                <a-avatar :size="32" :src="reply.author.avatar">
                  {{ reply.author.name[0] }}
                </a-avatar>
              </div>
              <div class="comment-content">
                <div class="comment-author">
                  <span class="author-name">{{ reply.author.name }}</span>
                  <span v-if="reply.author.isAnonymous" class="author-badge">游客</span>
                  <span class="comment-time">{{ formatTime(reply.createdAt) }}</span>
                </div>
                <div class="comment-text">{{ reply.content }}</div>
                <div class="comment-actions">
                  <a-button type="text" size="small" @click="handleReply(reply)">
                    回复
                  </a-button>
                  <a-button 
                    v-if="canDelete(reply)" 
                    type="text" 
                    size="small" 
                    danger
                    @click="handleDelete(reply.id)"
                  >
                    删除
                  </a-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <a-empty v-else description="暂无评论，快来抢沙发吧！" />

    <!-- 分页 -->
    <div v-if="total > pageSize" class="comment-pagination">
      <a-pagination
        :current="currentPage"
        :page-size="pageSize"
        :total="total"
        :show-size-changer="false"
        @change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { message } from 'ant-design-vue';
import type { Comment } from '@/types';
import { formatRelativeTime } from '@/utils/format';
import { useUserStore } from '@/stores/user';


// Props
interface Props {
  articleId: string;
  pageSize?: number;
}

const props = withDefaults(defineProps<Props>(), {
  pageSize: 10,
});

// Emits
const emit = defineEmits<{
  reply: [comment: Comment];
  delete: [commentId: string];
  pageChange: [page: number];
}>();

// Stores
const userStore = useUserStore();

// 状态
const loading = ref(false);
const comments = ref<Comment[]>([]);
const total = ref(0);
const currentPage = ref(1);

// 格式化时间
const formatTime = (date: Date) => {
  return formatRelativeTime(date);
};

// 判断是否可以删除评论
const canDelete = (comment: Comment) => {
  if (!userStore.isAuthenticated) return false;
  
  // 管理员可以删除所有评论
  if (userStore.isAdmin) return true;
  
  // 用户可以删除自己的评论
  return comment.author.id === userStore.currentUser?.id;
};

// 加载评论列表
const loadComments = async (page: number = 1) => {
  loading.value = true;
  try {
    console.log(page)
    // TODO: 调用评论 API
    // const response = await commentApi.getList({
    //   articleId: props.articleId,
    //   page,
    //   pageSize: props.pageSize,
    // });
    // comments.value = response.data;
    // total.value = response.total;

    // 模拟数据
    await new Promise(resolve => setTimeout(resolve, 500));
    
    comments.value = [
      {
        id: '1',
        articleId: props.articleId,
        content: '这篇文章写得真不错，学到了很多东西！',
        author: {
          id: '1',
          name: '张三',
          email: 'zhangsan@example.com',
          avatar: '',
          isAnonymous: false,
        },
        status: 'approved',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        replies: [
          {
            id: '2',
            articleId: props.articleId,
            content: '谢谢支持！',
            author: {
              id: 'admin',
              name: '博主',
              email: 'admin@example.com',
              avatar: '',
              isAnonymous: false,
            },
            parentId: '1',
            status: 'approved',
            createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
          },
        ],
      },
      {
        id: '3',
        articleId: props.articleId,
        content: '请问有相关的示例代码吗？',
        author: {
          name: '游客',
          email: 'guest@example.com',
          avatar: '',
          isAnonymous: true,
        },
        status: 'approved',
        createdAt: new Date(Date.now() - 30 * 60 * 1000),
      },
    ];
    total.value = 2;
  } catch (error) {
    console.error('加载评论失败:', error);
    message.error('加载评论失败');
  } finally {
    loading.value = false;
  }
};

// 处理回复
const handleReply = (comment: Comment) => {
  emit('reply', comment);
};

// 处理删除
const handleDelete = async (commentId: string) => {
  emit('delete', commentId);
};

// 处理分页变化
const handlePageChange = (page: number) => {
  currentPage.value = page;
  loadComments(page);
  emit('pageChange', page);
};

// 监听 articleId 变化
watch(() => props.articleId, () => {
  currentPage.value = 1;
  loadComments(1);
}, { immediate: true });

// 暴露刷新方法
defineExpose({
  refresh: () => loadComments(currentPage.value),
});
</script>

<style scoped>
.comment-list {
  margin-top: 40px;
}

.comment-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--border-color, #e0e0e0);
}

.comment-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #333333);
  margin: 0;
}

.comment-count {
  color: var(--text-secondary, #999999);
  font-weight: normal;
}

.comment-loading {
  display: flex;
  justify-content: center;
  padding: 40px;
}

.comment-items {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.comment-item {
  display: flex;
  gap: 12px;
}

.comment-reply {
  padding-left: 20px;
}

.comment-avatar {
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.author-name {
  font-weight: 500;
  color: var(--text-primary, #333333);
  font-size: 14px;
}

.author-badge {
  padding: 2px 8px;
  background: var(--bg-secondary, #f5f5f5);
  color: var(--text-secondary, #999999);
  border-radius: 4px;
  font-size: 12px;
}

.comment-time {
  color: var(--text-secondary, #999999);
  font-size: 13px;
}

.comment-text {
  color: var(--text-primary, #333333);
  line-height: 1.6;
  margin-bottom: 8px;
  word-wrap: break-word;
}

.comment-actions {
  display: flex;
  gap: 8px;
}

.comment-replies {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color, #e0e0e0);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-pagination {
  display: flex;
  justify-content: center;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color, #e0e0e0);
}

/* 响应式 */
@media (max-width: 768px) {
  .comment-item {
    gap: 8px;
  }

  .comment-reply {
    padding-left: 12px;
  }

  .comment-author {
    flex-wrap: wrap;
  }
}
</style>
