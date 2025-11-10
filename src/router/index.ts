// 路由配置
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { setupRouterGuards } from './guards';
import './types';

// 懒加载布局组件以优化首屏加载
const DefaultLayout = () => import('@/layouts/DefaultLayout.vue');
const BlankLayout = () => import('@/layouts/BlankLayout.vue');
const AdminLayout = () => import('@/layouts/AdminLayout.vue');

const routes: RouteRecordRaw[] = [
  // 前台路由
  {
    path: '/',
    component: DefaultLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/home/Index.vue'),
        meta: { title: '首页' },
      },
      {
        path: 'articles',
        name: 'ArticleList',
        component: () => import('@/views/article/List.vue'),
        meta: { title: '文章列表' },
      },
      {
        path: 'articles/:id',
        name: 'ArticleDetail',
        component: () => import('@/views/article/Detail.vue'),
        meta: { title: '文章详情' },
      },
      {
        path: 'categories',
        name: 'CategoryList',
        component: () => import('@/views/category/Index.vue'),
        meta: { title: '分类' },
      },
      {
        path: 'categories/:id',
        name: 'CategoryDetail',
        component: () => import('@/views/category/Detail.vue'),
        meta: { title: '分类详情' },
      },
      {
        path: 'tags',
        name: 'TagList',
        component: () => import('@/views/tag/Index.vue'),
        meta: { title: '标签' },
      },
      {
        path: 'tags/:id',
        name: 'TagDetail',
        component: () => import('@/views/tag/Detail.vue'),
        meta: { title: '标签详情' },
      },
      {
        path: 'search',
        name: 'Search',
        component: () => import('@/views/search/Index.vue'),
        meta: { title: '搜索' },
      },
      {
        path: 'about',
        name: 'About',
        component: () => import('@/views/about/Index.vue'),
        meta: { title: '关于' },
      },
      {
        path: 'guestbook',
        name: 'Guestbook',
        component: () => import('@/views/guestbook/Index.vue'),
        meta: { title: '留言板' },
      },
      {
        path: 'resources',
        name: 'ResourceList',
        component: () => import('@/views/resource/Index.vue'),
        meta: { title: '资源下载' },
      },
      {
        path: 'projects',
        name: 'ProjectList',
        component: () => import('@/views/project/Index.vue'),
        meta: { title: '项目展示' },
      },
    ],
  },

  // 认证路由
  {
    path: '/auth',
    component: BlankLayout,
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/views/auth/Login.vue'),
        meta: { title: '登录' },
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('@/views/auth/Register.vue'),
        meta: { title: '注册' },
      },
    ],
  },

  // 后台管理路由
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '仪表盘', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'articles',
        name: 'AdminArticles',
        component: () => import('@/views/admin/ArticleManage.vue'),
        meta: { title: '文章管理', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'articles/new',
        name: 'AdminArticleNew',
        component: () => import('@/views/admin/ArticleEdit.vue'),
        meta: { title: '新建文章', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'articles/:id/edit',
        name: 'AdminArticleEdit',
        component: () => import('@/views/admin/ArticleEdit.vue'),
        meta: { title: '编辑文章', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'categories',
        name: 'AdminCategories',
        component: () => import('@/views/admin/CategoryManage.vue'),
        meta: { title: '分类管理', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'tags',
        name: 'AdminTags',
        component: () => import('@/views/admin/TagManage.vue'),
        meta: { title: '标签管理', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'comments',
        name: 'AdminComments',
        component: () => import('@/views/admin/CommentManage.vue'),
        meta: { title: '评论管理', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'settings',
        name: 'AdminSettings',
        component: () => import('@/views/admin/Settings.vue'),
        meta: { title: '系统设置', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'resources',
        name: 'AdminResources',
        component: () => import('@/views/admin/ResourceManage.vue'),
        meta: { title: '资源管理', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'projects',
        name: 'AdminProjects',
        component: () => import('@/views/admin/ProjectManage.vue'),
        meta: { title: '项目管理', requiresAuth: true, requiresAdmin: true },
      },
    ],
  },

  // 404 页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面未找到' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 设置路由守卫
setupRouterGuards(router);

export default router;
