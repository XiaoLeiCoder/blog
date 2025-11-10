<template>
  <div class="dashboard-container p-6">
    <h1 class="text-2xl font-bold mb-6">仪表盘</h1>

    <!-- 统计卡片 -->
    <a-row :gutter="16" class="mb-6">
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card">
          <a-statistic
            title="文章总数"
            :value="stats.articleCount"
            :prefix="h(FileTextOutlined)"
          >
            <template #suffix>
              <span class="text-sm text-gray-500">
                今日 +{{ stats.todayArticleCount }}
              </span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card">
          <a-statistic
            title="评论总数"
            :value="stats.commentCount"
            :prefix="h(CommentOutlined)"
          >
            <template #suffix>
              <span class="text-sm text-gray-500">
                今日 +{{ stats.todayCommentCount }}
              </span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card">
          <a-statistic
            title="访问总量"
            :value="stats.viewCount"
            :prefix="h(EyeOutlined)"
          >
            <template #suffix>
              <span class="text-sm text-gray-500">
                今日 +{{ stats.todayViewCount }}
              </span>
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="12" :lg="6">
        <a-card class="stat-card">
          <a-statistic
            title="用户总数"
            :value="stats.userCount"
            :prefix="h(UserOutlined)"
          />
        </a-card>
      </a-col>
    </a-row>

    <!-- 图表区域 -->
    <a-card title="数据趋势" class="mb-6">
      <template #extra>
        <a-radio-group v-model:value="chartDays" @change="loadChartData">
          <a-radio-button :value="7">最近7天</a-radio-button>
          <a-radio-button :value="30">最近30天</a-radio-button>
        </a-radio-group>
      </template>
      <div ref="chartRef" class="chart-container" style="height: 400px"></div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from 'vue';
import { message } from 'ant-design-vue';
import {
  FileTextOutlined,
  CommentOutlined,
  EyeOutlined,
  UserOutlined,
} from '@ant-design/icons-vue';
import { getDashboardStats, getChartData } from '@/api';
import type { DashboardStats, ChartData } from '@/api/dashboard';
import * as echarts from 'echarts';

// 统计数据
const stats = ref<DashboardStats>({
  articleCount: 0,
  commentCount: 0,
  viewCount: 0,
  userCount: 0,
  todayArticleCount: 0,
  todayCommentCount: 0,
  todayViewCount: 0,
});

// 图表相关
const chartRef = ref<HTMLElement>();
const chartDays = ref(7);
let chartInstance: echarts.ECharts | null = null;

// 加载统计数据
const loadStats = async () => {
  try {
    const res = await getDashboardStats();
    if (res.code === 200) {
      stats.value = res.data;
    }
  } catch (error) {
    message.error('加载统计数据失败');
  }
};

// 加载图表数据
const loadChartData = async () => {
  try {
    const res = await getChartData(chartDays.value);
    if (res.code === 200) {
      renderChart(res.data);
    }
  } catch (error) {
    message.error('加载图表数据失败');
  }
};

// 渲染图表
const renderChart = (data: ChartData[]) => {
  if (!chartRef.value) return;

  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }

  const dates = data.map(item => item.date);
  const articleData = data.map(item => item.articleCount);
  const commentData = data.map(item => item.commentCount);
  const viewData = data.map(item => item.viewCount);

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
    },
    legend: {
      data: ['文章数', '评论数', '访问量'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '文章数',
        type: 'line',
        data: articleData,
        smooth: true,
        itemStyle: { color: '#1890ff' },
      },
      {
        name: '评论数',
        type: 'line',
        data: commentData,
        smooth: true,
        itemStyle: { color: '#52c41a' },
      },
      {
        name: '访问量',
        type: 'line',
        data: viewData,
        smooth: true,
        itemStyle: { color: '#faad14' },
      },
    ],
  };

  chartInstance.setOption(option);
};

onMounted(() => {
  loadStats();
  loadChartData();

  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    chartInstance?.resize();
  });
});
</script>

<style scoped>
.dashboard-container {
  background: #f0f2f5;
  min-height: 100vh;
}

.stat-card {
  margin-bottom: 16px;
}

.chart-container {
  width: 100%;
}
</style>
