<template>
  <div class="resource-page">
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold mb-6">资源下载</h1>

      <!-- 搜索和筛选 -->
      <div class="mb-6 flex flex-col md:flex-row gap-4">
        <a-input-search
          v-model:value="searchKeyword"
          placeholder="搜索资源..."
          class="flex-1"
          @search="handleSearch"
        />
        <a-select
          v-model:value="selectedCategory"
          placeholder="选择分类"
          class="w-full md:w-48"
          @change="handleCategoryChange"
        >
          <a-select-option value="">全部分类</a-select-option>
          <a-select-option value="software">软件工具</a-select-option>
          <a-select-option value="document">文档资料</a-select-option>
          <a-select-option value="template">模板素材</a-select-option>
          <a-select-option value="other">其他</a-select-option>
        </a-select>
      </div>

      <!-- 资源列表 -->
      <a-spin :spinning="loading">
        <div v-if="resources.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="resource in resources"
            :key="resource.id"
            class="resource-card bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div v-if="resource.coverImage" class="mb-4">
              <img
                :src="resource.coverImage"
                :alt="resource.name"
                class="w-full h-40 object-cover rounded"
              />
            </div>
            <h3 class="text-xl font-semibold mb-2">{{ resource.name }}</h3>
            <p class="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {{ resource.description }}
            </p>
            <div class="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
              <span>{{ formatFileSize(resource.fileSize) }}</span>
              <span>下载: {{ resource.downloadCount }}</span>
            </div>
            <div v-if="resource.tags && resource.tags.length > 0" class="mb-4">
              <a-tag v-for="tag in resource.tags" :key="tag" color="blue" class="mr-2">
                {{ tag }}
              </a-tag>
            </div>
            <a-button
              type="primary"
              block
              @click="handleDownload(resource)"
            >
              <DownloadOutlined /> 下载
            </a-button>
          </div>
        </div>

        <a-empty v-else description="暂无资源" />
      </a-spin>

      <!-- 分页 -->
      <div v-if="total > 0" class="mt-8 flex justify-center">
        <a-pagination
          v-model:current="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          show-size-changer
          @change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { message } from 'ant-design-vue';
import { DownloadOutlined } from '@ant-design/icons-vue';
import { getResourceList, downloadResource } from '@/api/resource';
import type { Resource } from '@/types/resource';

const loading = ref(false);
const resources = ref<Resource[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(12);
const searchKeyword = ref('');
const selectedCategory = ref('');

// 获取资源列表
const fetchResources = async () => {
  loading.value = true;
  try {
    const response = await getResourceList({
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      category: selectedCategory.value || undefined,
      sortBy: 'createdAt',
      order: 'desc'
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

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchResources();
};

// 分类变更
const handleCategoryChange = () => {
  currentPage.value = 1;
  fetchResources();
};

// 分页变更
const handlePageChange = () => {
  fetchResources();
};

// 下载资源
const handleDownload = async (resource: Resource) => {
  try {
    await downloadResource(resource.id);
    message.success('开始下载');
    // 更新下载次数
    resource.downloadCount++;
  } catch (error) {
    message.error('下载失败');
  }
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

<style scoped>
.resource-card {
  transition: all 0.3s ease;
}

.resource-card:hover {
  transform: translateY(-4px);
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
