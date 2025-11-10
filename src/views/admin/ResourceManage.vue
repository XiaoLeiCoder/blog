<template>
  <div class="resource-manage">
    <div class="mb-4 flex justify-between items-center">
      <h2 class="text-2xl font-bold">资源管理</h2>
      <a-button type="primary" @click="showCreateModal">
        <PlusOutlined /> 添加资源
      </a-button>
    </div>

    <!-- 搜索和筛选 -->
    <div class="mb-4 flex gap-4">
      <a-input-search
        v-model:value="searchKeyword"
        placeholder="搜索资源..."
        class="flex-1"
        @search="fetchResources"
      />
      <a-select
        v-model:value="selectedCategory"
        placeholder="选择分类"
        class="w-48"
        @change="fetchResources"
      >
        <a-select-option value="">全部分类</a-select-option>
        <a-select-option value="software">软件工具</a-select-option>
        <a-select-option value="document">文档资料</a-select-option>
        <a-select-option value="template">模板素材</a-select-option>
        <a-select-option value="other">其他</a-select-option>
      </a-select>
    </div>

    <!-- 资源表格 -->
    <a-table
      :columns="columns"
      :data-source="resources"
      :loading="loading"
      :pagination="{
        current: currentPage,
        pageSize: pageSize,
        total: total,
        showSizeChanger: true,
        onChange: handlePageChange,
        onShowSizeChange: handlePageChange
      }"
      row-key="id"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <div class="flex items-center gap-2">
            <img
              v-if="record.coverImage"
              :src="record.coverImage"
              :alt="record.name"
              class="w-10 h-10 object-cover rounded"
            />
            <span>{{ record.name }}</span>
          </div>
        </template>
        <template v-else-if="column.key === 'fileSize'">
          {{ formatFileSize(record.fileSize) }}
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag :color="record.status === 'active' ? 'green' : 'red'">
            {{ record.status === 'active' ? '启用' : '禁用' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'createdAt'">
          {{ formatDate(record.createdAt) }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button type="link" size="small" @click="showEditModal(record)">
              编辑
            </a-button>
            <a-popconfirm
              title="确定要删除这个资源吗？"
              @confirm="handleDelete(record.id)"
            >
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 创建/编辑模态框 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑资源' : '添加资源'"
      width="800px"
      @ok="handleSubmit"
      @cancel="handleCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        layout="vertical"
      >
        <a-form-item label="资源名称" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入资源名称" />
        </a-form-item>

        <a-form-item label="资源描述" name="description">
          <a-textarea
            v-model:value="formData.description"
            placeholder="请输入资源描述"
            :rows="4"
          />
        </a-form-item>

        <a-form-item label="资源文件" name="fileUrl">
          <a-upload
            :file-list="fileList"
            :before-upload="handleFileUpload"
            @remove="handleFileRemove"
          >
            <a-button>
              <UploadOutlined /> 选择文件
            </a-button>
          </a-upload>
          <div v-if="formData.fileUrl" class="mt-2 text-sm text-gray-500">
            当前文件: {{ formData.fileUrl }}
          </div>
        </a-form-item>

        <a-form-item label="封面图片">
          <a-upload
            list-type="picture-card"
            :file-list="coverImageList"
            :before-upload="handleCoverUpload"
            @remove="handleCoverRemove"
          >
            <div v-if="coverImageList.length < 1">
              <PlusOutlined />
              <div class="mt-2">上传封面</div>
            </div>
          </a-upload>
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分类">
              <a-select v-model:value="formData.category" placeholder="选择分类">
                <a-select-option value="software">软件工具</a-select-option>
                <a-select-option value="document">文档资料</a-select-option>
                <a-select-option value="template">模板素材</a-select-option>
                <a-select-option value="other">其他</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="版本号">
              <a-input v-model:value="formData.version" placeholder="如: v1.0.0" />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="标签">
          <a-select
            v-model:value="formData.tags"
            mode="tags"
            placeholder="输入标签后按回车"
          />
        </a-form-item>

        <a-form-item label="状态" name="status">
          <a-radio-group v-model:value="formData.status">
            <a-radio value="active">启用</a-radio>
            <a-radio value="inactive">禁用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons-vue';
import { getResourceList, createResource, updateResource, deleteResource } from '@/api/resource';
import { uploadFile } from '@/api/upload';
import type { Resource, ResourceFormData } from '@/types/resource';
import { formatDate } from '@/utils/format';

const loading = ref(false);
const resources = ref<Resource[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const searchKeyword = ref('');
const selectedCategory = ref('');

const modalVisible = ref(false);
const isEdit = ref(false);
const editingId = ref('');
const formRef = ref();
const fileList = ref<any[]>([]);
const coverImageList = ref<any[]>([]);

const formData = reactive<ResourceFormData>({
  name: '',
  description: '',
  fileUrl: '',
  category: '',
  tags: [],
  coverImage: '',
  version: '',
  status: 'active'
});

const rules = {
  name: [{ required: true, message: '请输入资源名称' }],
  description: [{ required: true, message: '请输入资源描述' }],
  fileUrl: [{ required: true, message: '请上传资源文件' }],
  status: [{ required: true, message: '请选择状态' }]
};

const columns = [
  { title: '资源名称', key: 'name', dataIndex: 'name' },
  { title: '分类', key: 'category', dataIndex: 'category' },
  { title: '文件大小', key: 'fileSize', dataIndex: 'fileSize' },
  { title: '下载次数', key: 'downloadCount', dataIndex: 'downloadCount' },
  { title: '状态', key: 'status', dataIndex: 'status' },
  { title: '创建时间', key: 'createdAt', dataIndex: 'createdAt' },
  { title: '操作', key: 'action', width: 150 }
];

// 获取资源列表
const fetchResources = async () => {
  loading.value = true;
  try {
    const response = await getResourceList({
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      category: selectedCategory.value || undefined
    });
    
    if (response.code === 200 && response.data) {
      resources.value = response.data.items;
      total.value = response.data.total;
    }
  } catch (error) {
    message.error('获取资源列表失败');
  } finally {
    loading.value = false;
  }
};

// 分页变更
const handlePageChange = (page: number, size: number) => {
  currentPage.value = page;
  pageSize.value = size;
  fetchResources();
};

// 显示创建模态框
const showCreateModal = () => {
  isEdit.value = false;
  resetForm();
  modalVisible.value = true;
};

// 显示编辑模态框
const showEditModal = (record: Resource) => {
  isEdit.value = true;
  editingId.value = record.id;
  Object.assign(formData, {
    name: record.name,
    description: record.description,
    fileUrl: record.fileUrl,
    category: record.category,
    tags: record.tags || [],
    coverImage: record.coverImage,
    version: record.version,
    status: record.status
  });
  
  if (record.coverImage) {
    coverImageList.value = [{
      uid: '-1',
      name: 'cover.jpg',
      status: 'done',
      url: record.coverImage
    }];
  }
  
  modalVisible.value = true;
};

// 文件上传
const handleFileUpload = async (file: File) => {
  try {
    const response = await uploadFile(file);
    if (response.code === 200 && response.data) {
      formData.fileUrl = response.data.url;
      fileList.value = [{
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: response.data.url
      }];
      message.success('文件上传成功');
    }
  } catch (error) {
    message.error('文件上传失败');
  }
  return false;
};

// 移除文件
const handleFileRemove = () => {
  formData.fileUrl = '';
  fileList.value = [];
};

// 封面上传
const handleCoverUpload = async (file: File) => {
  try {
    const response = await uploadFile(file);
    if (response.code === 200 && response.data) {
      formData.coverImage = response.data.url;
      coverImageList.value = [{
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: response.data.url
      }];
      message.success('封面上传成功');
    }
  } catch (error) {
    message.error('封面上传失败');
  }
  return false;
};

// 移除封面
const handleCoverRemove = () => {
  formData.coverImage = '';
  coverImageList.value = [];
};

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    
    if (isEdit.value) {
      await updateResource(editingId.value, formData);
      message.success('更新成功');
    } else {
      await createResource(formData);
      message.success('创建成功');
    }
    
    modalVisible.value = false;
    fetchResources();
  } catch (error) {
    console.error('表单验证失败:', error);
  }
};

// 取消
const handleCancel = () => {
  modalVisible.value = false;
  resetForm();
};

// 删除
const handleDelete = async (id: string) => {
  try {
    await deleteResource(id);
    message.success('删除成功');
    fetchResources();
  } catch (error) {
    message.error('删除失败');
  }
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    name: '',
    description: '',
    fileUrl: '',
    category: '',
    tags: [],
    coverImage: '',
    version: '',
    status: 'active'
  });
  fileList.value = [];
  coverImageList.value = [];
  formRef.value?.resetFields();
};

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

onMounted(() => {
  fetchResources();
});
</script>
