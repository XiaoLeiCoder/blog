<template>
  <div class="category-manage-container p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">分类管理</h1>
      <a-button type="primary" @click="handleCreate">
        <template #icon><PlusOutlined /></template>
        新建分类
      </a-button>
    </div>

    <!-- 分类列表 -->
    <a-card>
      <a-table
        :columns="columns"
        :data-source="categories"
        :loading="loading"
        :pagination="false"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'icon'">
            <span v-if="record.icon" class="text-2xl">{{ record.icon }}</span>
            <span v-else class="text-gray-400">-</span>
          </template>
          <template v-else-if="column.key === 'articleCount'">
            <a-tag color="blue">{{ record.articleCount }} 篇</a-tag>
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
                :disabled="record.articleCount > 0"
              >
                删除
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 编辑对话框 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑分类' : '新建分类'"
      @ok="handleSubmit"
      @cancel="handleCancel"
      :confirm-loading="submitting"
    >
      <a-form
        :model="formData"
        :rules="rules"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 19 }"
        ref="formRef"
      >
        <a-form-item label="分类名称" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入分类名称" />
        </a-form-item>

        <a-form-item label="分类别名" name="slug">
          <a-input
            v-model:value="formData.slug"
            placeholder="用于 URL，如：technology"
          />
        </a-form-item>

        <a-form-item label="分类描述" name="description">
          <a-textarea
            v-model:value="formData.description"
            placeholder="请输入分类描述"
            :rows="3"
          />
        </a-form-item>

        <a-form-item label="分类图标" name="icon">
          <a-input
            v-model:value="formData.icon"
            placeholder="输入 emoji 或图标"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message, Modal } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import {
  getCategoryList,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/api';
import type { Category } from '@/types';
import type { CategoryFormData } from '@/api/category';
import { formatDate } from '@/utils/format';

// 分类列表
const categories = ref<Category[]>([]);
const loading = ref(false);

// 对话框
const modalVisible = ref(false);
const isEdit = ref(false);
const currentId = ref('');
const formRef = ref();
const submitting = ref(false);

// 表单数据
const formData = reactive<CategoryFormData>({
  name: '',
  slug: '',
  description: '',
  icon: '',
});

// 表单验证规则
const rules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  slug: [
    { required: true, message: '请输入分类别名', trigger: 'blur' },
    {
      pattern: /^[a-z0-9-]+$/,
      message: '只能包含小写字母、数字和连字符',
      trigger: 'blur',
    },
  ],
};

// 表格列定义
const columns = [
  {
    title: '图标',
    key: 'icon',
    width: 80,
  },
  {
    title: '分类名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '别名',
    dataIndex: 'slug',
    key: 'slug',
  },
  {
    title: '描述',
    dataIndex: 'description',
    key: 'description',
  },
  {
    title: '文章数',
    key: 'articleCount',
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
  },
];

// 加载分类列表
const loadCategories = async () => {
  loading.value = true;
  try {
    const res = await getCategoryList();
    if (res.code === 200) {
      categories.value = res.data;
    }
  } catch (error) {
    message.error('加载分类列表失败');
  } finally {
    loading.value = false;
  }
};

// 新建分类
const handleCreate = () => {
  isEdit.value = false;
  currentId.value = '';
  formData.name = '';
  formData.slug = '';
  formData.description = '';
  formData.icon = '';
  modalVisible.value = true;
};

// 编辑分类
const handleEdit = (record: Category) => {
  isEdit.value = true;
  currentId.value = record.id;
  formData.name = record.name;
  formData.slug = record.slug;
  formData.description = record.description || '';
  formData.icon = record.icon || '';
  modalVisible.value = true;
};

// 删除分类
const handleDelete = (record: Category) => {
  if (record.articleCount > 0) {
    message.warning('该分类下还有文章，无法删除');
    return;
  }

  Modal.confirm({
    title: '确认删除',
    content: `确定要删除分类"${record.name}"吗？`,
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        const res = await deleteCategory(record.id);
        if (res.code === 200) {
          message.success('删除成功');
          loadCategories();
        }
      } catch (error) {
        message.error('删除失败');
      }
    },
  });
};

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    submitting.value = true;

    const data: CategoryFormData = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description,
      icon: formData.icon,
    };

    if (isEdit.value) {
      const res = await updateCategory(currentId.value, data);
      if (res.code === 200) {
        message.success('更新成功');
        modalVisible.value = false;
        loadCategories();
      }
    } else {
      const res = await createCategory(data);
      if (res.code === 200) {
        message.success('创建成功');
        modalVisible.value = false;
        loadCategories();
      }
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('请检查表单填写');
    } else {
      message.error(isEdit.value ? '更新失败' : '创建失败');
    }
  } finally {
    submitting.value = false;
  }
};

// 取消
const handleCancel = () => {
  modalVisible.value = false;
};

onMounted(() => {
  loadCategories();
});
</script>

<style scoped>
.category-manage-container {
  background: #f0f2f5;
  min-height: 100vh;
}
</style>
