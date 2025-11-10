<template>
  <div class="article-manage-container p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">文章管理</h1>
      <a-button type="primary" @click="handleCreate">
        <template #icon><PlusOutlined /></template>
        新建文章
      </a-button>
    </div>

    <!-- 搜索和筛选 -->
    <a-card class="mb-4">
      <a-form layout="inline" :model="searchForm">
        <a-form-item label="关键词">
          <a-input
            v-model:value="searchForm.keyword"
            placeholder="搜索标题或内容"
            style="width: 200px"
            @pressEnter="handleSearch"
          />
        </a-form-item>
        <a-form-item label="分类">
          <a-select
            v-model:value="searchForm.categoryId"
            placeholder="选择分类"
            style="width: 150px"
            allowClear
          >
            <a-select-option
              v-for="category in categories"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="状态">
          <a-select
            v-model:value="searchForm.status"
            placeholder="选择状态"
            style="width: 120px"
            allowClear
          >
            <a-select-option value="published">已发布</a-select-option>
            <a-select-option value="draft">草稿</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-button type="primary" @click="handleSearch">搜索</a-button>
          <a-button class="ml-2" @click="handleReset">重置</a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <!-- 文章列表 -->
    <a-card>
      <a-table
        :columns="columns"
        :data-source="articles"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'title'">
            <div class="flex items-center">
              <img
                v-if="record.coverImage"
                :src="record.coverImage"
                class="w-16 h-12 object-cover rounded mr-3"
              />
              <div>
                <div class="font-medium">{{ record.title }}</div>
                <div class="text-xs text-gray-500">{{ record.summary }}</div>
              </div>
            </div>
          </template>
          <template v-else-if="column.key === 'category'">
            <a-tag color="blue">{{ record.category.name }}</a-tag>
          </template>
          <template v-else-if="column.key === 'tags'">
            <a-tag
              v-for="tag in record.tags"
              :key="tag.id"
              :color="tag.color || 'default'"
            >
              {{ tag.name }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'published' ? 'green' : 'orange'">
              {{ record.status === 'published' ? '已发布' : '草稿' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'stats'">
            <div class="text-sm">
              <div><EyeOutlined /> {{ record.viewCount }}</div>
              <div><LikeOutlined /> {{ record.likeCount }}</div>
              <div><CommentOutlined /> {{ record.commentCount }}</div>
            </div>
          </template>
          <template v-else-if="column.key === 'createdAt'">
            {{ formatDate(record.createdAt) }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">
                编辑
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
import { useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';
import {
  PlusOutlined,
  EyeOutlined,
  LikeOutlined,
  CommentOutlined,
} from '@ant-design/icons-vue';
import { getArticleList, deleteArticle, getCategoryList } from '@/api';
import type { Article, Category } from '@/types';
import type { ArticleListParams } from '@/api/article';
import { formatDate } from '@/utils/format';

const router = useRouter();

// 搜索表单
const searchForm = reactive<Partial<ArticleListParams>>({
  keyword: '',
  categoryId: undefined,
  status: undefined,
});

// 文章列表
const articles = ref<Article[]>([]);
const categories = ref<Category[]>([]);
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
    title: '标题',
    key: 'title',
    width: 300,
  },
  {
    title: '分类',
    key: 'category',
    width: 100,
  },
  {
    title: '标签',
    key: 'tags',
    width: 150,
  },
  {
    title: '状态',
    key: 'status',
    width: 80,
  },
  {
    title: '统计',
    key: 'stats',
    width: 100,
  },
  {
    title: '创建时间',
    key: 'createdAt',
    width: 150,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right' as const,
  },
];

// 加载文章列表
const loadArticles = async () => {
  loading.value = true;
  try {
    const params: ArticleListParams = {
      page: pagination.current,
      pageSize: pagination.pageSize,
      ...searchForm,
    };
    const res = await getArticleList(params);
    if (res.code === 200) {
      articles.value = res.data.list;
      pagination.total = res.data.total;
    }
  } catch (error) {
    message.error('加载文章列表失败');
  } finally {
    loading.value = false;
  }
};

// 加载分类列表
const loadCategories = async () => {
  try {
    const res = await getCategoryList();
    if (res.code === 200) {
      categories.value = res.data;
    }
  } catch (error) {
    console.error('加载分类列表失败', error);
  }
};

// 搜索
const handleSearch = () => {
  pagination.current = 1;
  loadArticles();
};

// 重置
const handleReset = () => {
  searchForm.keyword = '';
  searchForm.categoryId = undefined;
  searchForm.status = undefined;
  pagination.current = 1;
  loadArticles();
};

// 表格变化
const handleTableChange = (pag: any) => {
  pagination.current = pag.current;
  pagination.pageSize = pag.pageSize;
  loadArticles();
};

// 新建文章
const handleCreate = () => {
  router.push('/admin/articles/new');
};

// 编辑文章
const handleEdit = (record: Article) => {
  router.push(`/admin/articles/${record.id}/edit`);
};

// 删除文章
const handleDelete = (record: Article) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除文章"${record.title}"吗？此操作不可恢复。`,
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        const res = await deleteArticle(record.id);
        if (res.code === 200) {
          message.success('删除成功');
          loadArticles();
        }
      } catch (error) {
        message.error('删除失败');
      }
    },
  });
};

onMounted(() => {
  loadArticles();
  loadCategories();
});
</script>

<style scoped>
.article-manage-container {
  background: #f0f2f5;
  min-height: 100vh;
}
</style>
