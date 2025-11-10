<template>
  <div class="project-manage">
    <div class="mb-4 flex justify-between items-center">
      <h2 class="text-2xl font-bold">项目管理</h2>
      <a-button type="primary" @click="showCreateModal">
        <PlusOutlined /> 添加项目
      </a-button>
    </div>

    <!-- 搜索 -->
    <div class="mb-4">
      <a-input-search
        v-model:value="searchKeyword"
        placeholder="搜索项目..."
        class="w-full md:w-96"
        @search="fetchProjects"
      />
    </div>

    <!-- 项目表格 -->
    <a-table
      :columns="columns"
      :data-source="projects"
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
              class="w-16 h-16 object-cover rounded"
            />
            <div>
              <div class="font-semibold">{{ record.name }}</div>
              <div class="text-xs text-gray-500">{{ record.description.slice(0, 50) }}...</div>
            </div>
          </div>
        </template>
        <template v-else-if="column.key === 'technologies'">
          <a-tag
            v-for="tech in record.technologies?.slice(0, 3)"
            :key="tech"
            color="blue"
            class="mb-1"
          >
            {{ tech }}
          </a-tag>
          <span v-if="record.technologies && record.technologies.length > 3">
            +{{ record.technologies.length - 3 }}
          </span>
        </template>
        <template v-else-if="column.key === 'links'">
          <div class="flex gap-2">
            <a-button
              v-if="record.demoUrl"
              type="link"
              size="small"
              :href="record.demoUrl"
              target="_blank"
            >
              演示
            </a-button>
            <a-button
              v-if="record.githubUrl"
              type="link"
              size="small"
              :href="record.githubUrl"
              target="_blank"
            >
              源码
            </a-button>
          </div>
        </template>
        <template v-else-if="column.key === 'stats'">
          <div class="text-sm">
            <div>浏览: {{ record.viewCount }}</div>
            <div>点赞: {{ record.likeCount }}</div>
          </div>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag :color="record.status === 'active' ? 'green' : 'red'">
            {{ record.status === 'active' ? '启用' : '禁用' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'order'">
          <a-input-number
            v-model:value="record.order"
            :min="0"
            size="small"
            @change="handleOrderChange(record)"
          />
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button type="link" size="small" @click="showEditModal(record)">
              编辑
            </a-button>
            <a-popconfirm
              title="确定要删除这个项目吗？"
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
      :title="isEdit ? '编辑项目' : '添加项目'"
      width="900px"
      @ok="handleSubmit"
      @cancel="handleCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        layout="vertical"
      >
        <a-form-item label="项目名称" name="name">
          <a-input v-model:value="formData.name" placeholder="请输入项目名称" />
        </a-form-item>

        <a-form-item label="项目描述" name="description">
          <a-textarea
            v-model:value="formData.description"
            placeholder="请输入项目描述"
            :rows="4"
          />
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

        <a-form-item label="项目截图">
          <a-upload
            list-type="picture-card"
            :file-list="screenshotList"
            :before-upload="handleScreenshotUpload"
            @remove="handleScreenshotRemove"
            multiple
          >
            <div v-if="screenshotList.length < 5">
              <PlusOutlined />
              <div class="mt-2">上传截图</div>
            </div>
          </a-upload>
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="演示地址">
              <a-input v-model:value="formData.demoUrl" placeholder="https://..." />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="GitHub 地址">
              <a-input v-model:value="formData.githubUrl" placeholder="https://github.com/..." />
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item label="技术栈">
          <a-select
            v-model:value="formData.technologies"
            mode="tags"
            placeholder="输入技术栈后按回车"
          />
        </a-form-item>

        <a-form-item label="主要特性">
          <a-select
            v-model:value="formData.features"
            mode="tags"
            placeholder="输入特性后按回车"
          />
        </a-form-item>

        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="排序" name="order">
              <a-input-number
                v-model:value="formData.order"
                :min="0"
                class="w-full"
                placeholder="数字越小越靠前"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="状态" name="status">
              <a-radio-group v-model:value="formData.status">
                <a-radio value="active">启用</a-radio>
                <a-radio value="inactive">禁用</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import { getProjectList, createProject, updateProject, deleteProject } from '@/api/project';
import { uploadFile } from '@/api/upload';
import type { Project, ProjectFormData } from '@/types/project';

const loading = ref(false);
const projects = ref<Project[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const searchKeyword = ref('');

const modalVisible = ref(false);
const isEdit = ref(false);
const editingId = ref('');
const formRef = ref();
const coverImageList = ref<any[]>([]);
const screenshotList = ref<any[]>([]);

const formData = reactive<ProjectFormData>({
  name: '',
  description: '',
  coverImage: '',
  screenshots: [],
  demoUrl: '',
  githubUrl: '',
  technologies: [],
  features: [],
  status: 'active',
  order: 0
});

const rules = {
  name: [{ required: true, message: '请输入项目名称' }],
  description: [{ required: true, message: '请输入项目描述' }],
  order: [{ required: true, message: '请输入排序' }],
  status: [{ required: true, message: '请选择状态' }]
};

const columns = [
  { title: '项目信息', key: 'name', width: 300 },
  { title: '技术栈', key: 'technologies', width: 200 },
  { title: '链接', key: 'links', width: 120 },
  { title: '统计', key: 'stats', width: 100 },
  { title: '排序', key: 'order', width: 100 },
  { title: '状态', key: 'status', width: 80 },
  { title: '操作', key: 'action', width: 150 }
];

// 获取项目列表
const fetchProjects = async () => {
  loading.value = true;
  try {
    const response = await getProjectList({
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      sortBy: 'order',
      order: 'asc'
    });
    
    if (response.code === 200 && response.data) {
      projects.value = response.data.items;
      total.value = response.data.total;
    }
  } catch (error) {
    message.error('获取项目列表失败');
  } finally {
    loading.value = false;
  }
};

// 分页变更
const handlePageChange = (page: number, size: number) => {
  currentPage.value = page;
  pageSize.value = size;
  fetchProjects();
};

// 显示创建模态框
const showCreateModal = () => {
  isEdit.value = false;
  resetForm();
  modalVisible.value = true;
};

// 显示编辑模态框
const showEditModal = (record: Project) => {
  isEdit.value = true;
  editingId.value = record.id;
  Object.assign(formData, {
    name: record.name,
    description: record.description,
    coverImage: record.coverImage,
    screenshots: record.screenshots || [],
    demoUrl: record.demoUrl,
    githubUrl: record.githubUrl,
    technologies: record.technologies || [],
    features: record.features || [],
    status: record.status,
    order: record.order
  });
  
  if (record.coverImage) {
    coverImageList.value = [{
      uid: '-1',
      name: 'cover.jpg',
      status: 'done',
      url: record.coverImage
    }];
  }
  
  if (record.screenshots && record.screenshots.length > 0) {
    screenshotList.value = record.screenshots.map((url, index) => ({
      uid: `-${index + 2}`,
      name: `screenshot-${index + 1}.jpg`,
      status: 'done',
      url
    }));
  }
  
  modalVisible.value = true;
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

// 截图上传
const handleScreenshotUpload = async (file: File) => {
  try {
    const response = await uploadFile(file);
    if (response.code === 200 && response.data) {
      formData.screenshots = formData.screenshots || [];
      formData.screenshots.push(response.data.url);
      screenshotList.value.push({
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: response.data.url
      });
      message.success('截图上传成功');
    }
  } catch (error) {
    message.error('截图上传失败');
  }
  return false;
};

// 移除截图
const handleScreenshotRemove = (file: any) => {
  const index = screenshotList.value.findIndex(item => item.uid === file.uid);
  if (index > -1) {
    screenshotList.value.splice(index, 1);
    formData.screenshots?.splice(index, 1);
  }
};

// 排序变更
const handleOrderChange = async (record: Project) => {
  try {
    await updateProject(record.id, { order: record.order });
    message.success('排序更新成功');
    fetchProjects();
  } catch (error) {
    message.error('排序更新失败');
  }
};

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    
    if (isEdit.value) {
      await updateProject(editingId.value, formData);
      message.success('更新成功');
    } else {
      await createProject(formData);
      message.success('创建成功');
    }
    
    modalVisible.value = false;
    fetchProjects();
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
    await deleteProject(id);
    message.success('删除成功');
    fetchProjects();
  } catch (error) {
    message.error('删除失败');
  }
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    name: '',
    description: '',
    coverImage: '',
    screenshots: [],
    demoUrl: '',
    githubUrl: '',
    technologies: [],
    features: [],
    status: 'active',
    order: 0
  });
  coverImageList.value = [];
  screenshotList.value = [];
  formRef.value?.resetFields();
};

onMounted(() => {
  fetchProjects();
});
</script>
