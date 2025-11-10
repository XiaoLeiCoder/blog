// 仪表盘相关 API
import { get } from '@/utils/request';
import type { ApiResponse } from '@/types';

// 统计数据类型
export interface DashboardStats {
  articleCount: number;
  commentCount: number;
  viewCount: number;
  userCount: number;
  todayArticleCount: number;
  todayCommentCount: number;
  todayViewCount: number;
}

// 图表数据类型
export interface ChartData {
  date: string;
  articleCount: number;
  commentCount: number;
  viewCount: number;
}

// 获取仪表盘统计数据
export function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  return get('/admin/dashboard/stats');
}

// 获取图表数据（最近7天或30天）
export function getChartData(days: number = 7): Promise<ApiResponse<ChartData[]>> {
  return get('/admin/dashboard/chart', { days });
}
