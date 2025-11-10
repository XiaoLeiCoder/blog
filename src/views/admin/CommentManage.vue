<template>
  <div class="comment-manage-container p-6">
    <h1 class="text-2xl font-bold mb-6">评论管理</h1>

    <!-- 筛选 -->
    <a-card class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-form-item label="状态">
          <a-select
            v-model:value="searchForm.status"
            placeholder="选择状态"
            style="width: 150px"
            allowClear
          >
            <a-select-option value="pending">待审核</a-select-option>
            <a-select-option value="approved">已通过</a-select-option>
            <a-select-option value="rejected">已拒绝</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-button type="primary" @click="handleSearch">搜索</a-button>
          <a-button class="ml-2" @click="handleReset">重置</a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- 评论列表 -->
    <a-card>
      <a-table
        :columns="columns"
        :data-source="comments"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'author'">
            <div class="flex items-center">
              <a-avatar
                :src="record.author.avatar"
                :size="32"
                class="mr-2"
              >
                {{ record.author.name.charAt(0) }}
              </a-avatar>
              <div>
                <div class="font-medium">{{ record.author.name }}</div>
                <div class="text-xs text-gray-500">{{ record.author.email }}</div>
                <a-tag
                  v-if="record.author.isAnonymous"
                  color="default"
                  size="small"
                >
                  匿名
                </a-tag>
              </div>
            </div>
          </template>
          <template v-else-if="column.key === 'content'">
            <div class="max-w-md">
              <p class="line-clamp-2">{{ record.content }}</p>
            </div>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag
              :color="
                record.status === 'approved'
                  ? 'green'
                  : record.status === 'rejected'
                  ? 'red'
                  : 'orange'
              "
            >
              {{
                record.status === 'approved'
                  ? '已通过'
                  : record.status === 'rejected'
                  ? '已拒绝'
                  : '待审核'
              }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button
                v-if="record.status === 'pending'"
                type="link"
                size="small"
                @click="handleApprove(record)"
              >
                通过
              </a-button>
              <a-button
                v-if="record.status === 'pending'"
                type="link"
                size="small"
                danger
                @click="handleReject(record)"
              >
                拒绝
              </a-button>
              <a-button
                type="link"
                size="small"
                danger
                @click="handleDelete(record)"
              >
                删除
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message, Modal } from 'ant-design-vue';
import { getCommentList, updateComment, deleteComment } from '@/api';
import type { Comment } from '@/types';
import type { CommentListParams } from '@/api/comment';
import { formatDate } from '@/utils/format';

// 搜索表单
const searchForm = reactive<Partial<CommentListParams>>({
  status: undefined,
});

// 评论列表
const comments = ref<Comment[]>([]);
const loading = ref(false);

// 分页
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`,
});

// 表格列定义
const columns = [
  {
    title: '评论者',
    key: 'author',
    width: 200,
  },
  {
    title: '评论内容',
    key: 'content',
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
  },
  {
    title: '评论时间',
    key: 'createdAt',
    width: 150,
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
    fixed: 'right' as const,
  },
];

// 加载评论列表
const loadComments = async () => {
  loading.value = true;
  try {
    const params: CommentListParams = {
      page: pagination.current,
      pageSize: pagination.pageSize,
      ...searchForm,
    };
    const res = await getCommentList(params);
    if (res.code === 200) {
      comments.value = res.data.list;
      pagination.total = res.data.total;
    }
  } catch (error) {
    message.error('加载评论列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  pagination.current = 1;
  loadComments();
};

// 重置
const handleReset = () => {
  searchForm.status = undefined;
  pagination.current = 1;
  loadComments();
};

// 表格变化
const handleTableChange = (pag: any) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  loadComments();
};

// 通过评论
const handleApprove = async (record: Comment) => {
  try {
    const res = await updateComment(record.id, { status: 'approved' });
    if (res.code === 200) {
      message.success('已通过');
      loadComments();
    }
  } catch (error) {
    message.error('操作失败');
  }
};

// 拒绝评论
const handleReject = async (record: Comment) => {
  try {
    const res = await updateComment(record.id, { status: 'rejected' });
    if (res.code === 200) {
      message.success('已拒绝');
      loadComments();
    }
  } catch (error) {
    message.error('操作失败');
  }
};

// 删除评论
const handleDelete = (record: Comment) => {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这条评论吗？此操作不可恢复。',
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        const res = await deleteComment(record.id);
        if (res.code === 200) {
          message.success('删除成功');
          loadComments();
        }
      } catch (error) {
        message.error('删除失败');
      }
    },
  });
};

onMounted(() => {
  loadComments();
});
</script>

<style scoped>
.comment-manage-container {
  background: #f0f2f5;
  min-height: 100vh;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
