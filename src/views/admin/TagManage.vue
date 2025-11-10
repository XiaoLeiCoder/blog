<template>
  <div class="tag-manage-container p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">标签管理</h1>
      <a-button type="primary" @click="handleCreate">
        <template #icon><PlusOutlined /></template>
        新建标签
      </a-button>
    </div>

    <!-- 标签列表 -->
    <a-card>
      <a-table
        :columns="columns"
        :data-source="tags"
        :loading="loading"
        :pagination="false"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a-tag :color="record.color || 'default'">{{ record.name }}</a-tag>
          </template>
          <template v-else-if="column.key === 'color'">
            <div class="flex items-center">
              <div
                v-if="record.color"
                class="w-6 h-6 rounded border"
                :style="{ backgroundColor: record.color }"
              ></div>
              <span class="ml-2">{{ record.color || '-' }}</span>
            </div>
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
      :title="isEdit ? '编辑标签' : '新建标签'"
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
        <a-form-item label="标签名称" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入标签名称" />
        </a-form-item>

        <a-form-item label="标签别名" name="slug">
          <a-input
            v-model:value="formData.slug"
            placeholder="用于 URL，如：javascript"
          />
        </a-form-item>

        <a-form-item label="标签颜色" name="color">
          <div class="flex items-center">
            <a-input
              v-model:value="formData.color"
              placeholder="如：#1890ff 或 blue"
              style="width: 200px"
            />
            <div
              v-if="formData.color"
              class="w-8 h-8 rounded border ml-2"
              :style="{ backgroundColor: formData.color }"
            ></div>
          </div>
          <div class="mt-2">
            <span class="text-sm text-gray-500">常用颜色：</span>
            <a-space class="mt-1">
              <div
                v-for="color in presetColors"
                :key="color"
                class="w-6 h-6 rounded border cursor-pointer hover:scale-110 transition-transform"
                :style="{ backgroundColor: color }"
                @click="formData.color = color"
              ></div>
            </a-space>
          </div>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message, Modal } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import { getTagList, createTag, updateTag, deleteTag } from '@/api';
import type { Tag } from '@/types';
import type { TagFormData } from '@/api/tag';
import { formatDate } from '@/utils/format';

// 标签列表
const tags = ref<Tag[]>([]);
const loading = ref(false);

// 对话框
const modalVisible = ref(false);
const isEdit = ref(false);
const currentId = ref('');
const formRef = ref();
const submitting = ref(false);

// 表单数据
const formData = reactive<TagFormData>({
  name: '',
  slug: '',
  color: '',
});

// 预设颜色
const presetColors = [
  '#1890ff',
  '#52c41a',
  '#faad14',
  '#f5222d',
  '#722ed1',
  '#13c2c2',
  '#eb2f96',
  '#fa8c16',
];

// 表单验证规则
const rules = {
  name: [{ required: true, message: '请输入标签名称', trigger: 'blur' }],
  slug: [
    { required: true, message: '请输入标签别名', trigger: 'blur' },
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
    title: '标签名称',
    key: 'name',
  },
  {
    title: '别名',
    dataIndex: 'slug',
    key: 'slug',
  },
  {
    title: '颜色',
    key: 'color',
    width: 150,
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

// 加载标签列表
const loadTags = async () => {
  loading.value = true;
  try {
    const res = await getTagList();
    if (res.code === 200) {
      tags.value = res.data;
    }
  } catch (error) {
    message.error('加载标签列表失败');
  } finally {
    loading.value = false;
  }
};

// 新建标签
const handleCreate = () => {
  isEdit.value = false;
  currentId.value = '';
  formData.name = '';
  formData.slug = '';
  formData.color = '';
  modalVisible.value = true;
};

// 编辑标签
const handleEdit = (record: Tag) => {
  isEdit.value = true;
  currentId.value = record.id;
  formData.name = record.name;
  formData.slug = record.slug;
  formData.color = record.color || '';
  modalVisible.value = true;
};

// 删除标签
const handleDelete = (record: Tag) => {
  if (record.articleCount > 0) {
    message.warning('该标签下还有文章，无法删除');
    return;
  }

  Modal.confirm({
    title: '确认删除',
    content: `确定要删除标签"${record.name}"吗？`,
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        const res = await deleteTag(record.id);
        if (res.code === 200) {
          message.success('删除成功');
          loadTags();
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

    const data: TagFormData = {
      name: formData.name,
      slug: formData.slug,
      color: formData.color,
    };

    if (isEdit.value) {
      const res = await updateTag(currentId.value, data);
      if (res.code === 200) {
        message.success('更新成功');
        modalVisible.value = false;
        loadTags();
      }
    } else {
      const res = await createTag(data);
      if (res.code === 200) {
        message.success('创建成功');
        modalVisible.value = false;
        loadTags();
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
  loadTags();
});
</script>

<style scoped>
.tag-manage-container {
  background: #f0f2f5;
  min-height: 100vh;
}
</style>
