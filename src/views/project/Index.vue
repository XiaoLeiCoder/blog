<template>
  <div class="project-page">
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold mb-6">项目展示</h1>

      <!-- 搜索和筛选 -->
      <div class="mb-6 flex flex-col md:flex-row gap-4">
        <a-input-search
          v-model:value="searchKeyword"
          placeholder="搜索项目..."
          class="flex-1"
          @search="handleSearch"
        />
        <a-select
          v-model:value="selectedTechnology"
          placeholder="选择技术栈"
          class="w-full md:w-48"
          @change="handleTechnologyChange"
        >
          <a-select-option value="">全部技术</a-select-option>
          <a-select-option value="Vue">Vue</a-select-option>
          <a-select-option value="React">React</a-select-option>
          <a-select-option value="Node.js">Node.js</a-select-option>
          <a-select-option value="TypeScript">TypeScript</a-select-option>
          <a-select-option value="Python">Python</a-select-option>
        </a-select>
      </div>

      <!-- 项目列表 -->
      <a-spin :spinning="loading">
        <div v-if="projects.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="project in projects"
            :key="project.id"
            class="project-card bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
          >
            <div v-if="project.coverImage" class="relative">
              <img
                :src="project.coverImage"
                :alt="project.name"
                class="w-full h-48 object-cover"
              />
              <div class="absolute top-2 right-2 flex gap-2">
                <a-tag color="blue">{{ project.viewCount }} 浏览</a-tag>
                <a-tag color="red">{{ project.likeCount }} 点赞</a-tag>
              </div>
            </div>
            
            <div class="p-6">
              <h3 class="text-xl font-semibold mb-2">{{ project.name }}</h3>
              <p class="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                {{ project.description }}
              </p>

              <!-- 技术栈 -->
              <div v-if="project.technologies && project.technologies.length > 0" class="mb-4">
                <div class="text-sm text-gray-500 mb-2">技术栈:</div>
                <div class="flex flex-wrap gap-2">
                  <a-tag
                    v-for="tech in project.technologies"
                    :key="tech"
                    color="processing"
                  >
                    {{ tech }}
                  </a-tag>
                </div>
              </div>

              <!-- 功能特性 -->
              <div v-if="project.features && project.features.length > 0" class="mb-4">
                <div class="text-sm text-gray-500 mb-2">主要特性:</div>
                <ul class="text-sm text-gray-600 dark:text-gray-400 list-disc list-inside">
                  <li v-for="(feature, index) in project.features.slice(0, 3)" :key="index">
                    {{ feature }}
                  </li>
                </ul>
              </div>

              <!-- 操作按钮 -->
              <div class="flex gap-2">
                <a-button
                  v-if="project.demoUrl"
                  type="primary"
                  :href="project.demoUrl"
                  target="_blank"
                  class="flex-1"
                >
                  <EyeOutlined /> 在线演示
                </a-button>
                <a-button
                  v-if="project.githubUrl"
                  :href="project.githubUrl"
                  target="_blank"
                  class="flex-1"
                >
                  <GithubOutlined /> 源码
                </a-button>
                <a-button
                  type="text"
                  @click="handleLike(project)"
                >
                  <HeartOutlined /> {{ project.likeCount }}
                </a-button>
              </div>
            </div>
          </div>
        </div>

        <a-empty v-else description="暂无项目" />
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
import { EyeOutlined, GithubOutlined, HeartOutlined } from '@ant-design/icons-vue';
import { getProjectList, likeProject, incrementProjectView } from '@/api/project';
import type { Project } from '@/types/project';

const loading = ref(false);
const projects = ref<Project[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(9);
const searchKeyword = ref('');
const selectedTechnology = ref('');

// 获取项目列表
const fetchProjects = async () => {
  loading.value = true;
  try {
    const response = await getProjectList({
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      technology: selectedTechnology.value || undefined,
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

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchProjects();
};

// 技术栈变更
const handleTechnologyChange = () => {
  currentPage.value = 1;
  fetchProjects();
};

// 分页变更
const handlePageChange = () => {
  fetchProjects();
};

// 点赞项目
const handleLike = async (project: Project) => {
  try {
    await likeProject(project.id);
    message.success('点赞成功');
    project.likeCount++;
  } catch (error) {
    message.error('点赞失败');
  }
};

// 增加浏览量
const trackView = async (projectId: string) => {
  try {
    await incrementProjectView(projectId);
  } catch (error) {
    console.error('Failed to track view:', error);
  }
};

onMounted(() => {
  fetchProjects();
});
</script>

<style scoped>
.project-card {
  transition: all 0.3s ease;
}

.project-card:hover {
  transform: translateY(-4px);
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
