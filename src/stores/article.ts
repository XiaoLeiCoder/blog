// 文章状态管理
import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Article, PaginationParams } from '@/types';

export interface ArticleListParams extends PaginationParams {
  categoryId?: string;
  tagId?: string;
  keyword?: string;
  status?: 'draft' | 'published';
  sortBy?: 'createdAt' | 'viewCount' | 'likeCount';
  sortOrder?: 'asc' | 'desc';
}

export const useArticleStore = defineStore('article', () => {
  // 状态
  const articles = ref<Article[]>([]);
  const currentArticle = ref<Article | null>(null);
  const total = ref<number>(0);
  const loading = ref<boolean>(false);

  /**
   * 获取文章列表
   */
  async function fetchArticles(params: ArticleListParams): Promise<void> {
    try {
      loading.value = true;

      // TODO: 调用文章列表 API
      // const response = await articleApi.getArticles(params);
      // articles.value = response.data.list;
      // total.value = response.data.total;

      // 模拟 API 响应（实际使用时会用到 params 参数）
      console.log('Fetching articles with params:', params);
      const mockArticles: Article[] = [
        {
          id: '1',
          title: '示例文章标题',
          content: '# 示例文章内容\n\n这是一篇示例文章。',
          summary: '这是文章摘要',
          coverImage: 'https://via.placeholder.com/800x400',
          author: {
            id: '1',
            name: '博主',
            avatar: 'https://via.placeholder.com/100',
          },
          categoryId: '1',
          category: {
            id: '1',
            name: '技术',
            slug: 'tech',
            articleCount: 10,
            createdAt: new Date(),
          },
          tags: [
            {
              id: '1',
              name: 'Vue',
              slug: 'vue',
              articleCount: 5,
              createdAt: new Date(),
            },
          ],
          status: 'published',
          viewCount: 100,
          likeCount: 10,
          commentCount: 5,
          seo: {
            title: '示例文章标题',
            keywords: 'Vue, TypeScript',
            description: '这是文章摘要',
          },
          createdAt: new Date(),
          updatedAt: new Date(),
          publishedAt: new Date(),
        },
      ];

      articles.value = mockArticles;
      total.value = mockArticles.length;
    } catch (error) {
      console.error('获取文章列表失败:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 根据 ID 获取文章详情
   */
  async function fetchArticleById(id: string): Promise<void> {
    try {
      loading.value = true;

      // TODO: 调用文章详情 API
      // const response = await articleApi.getArticleById(id);
      // currentArticle.value = response.data;

      // 模拟 API 响应
      const mockArticle: Article = {
        id,
        title: '示例文章标题',
        content: '# 示例文章内容\n\n这是一篇示例文章的详细内容。\n\n## 章节 1\n\n内容...',
        summary: '这是文章摘要',
        coverImage: 'https://via.placeholder.com/800x400',
        author: {
          id: '1',
          name: '博主',
          avatar: 'https://via.placeholder.com/100',
        },
        categoryId: '1',
        category: {
          id: '1',
          name: '技术',
          slug: 'tech',
          articleCount: 10,
          createdAt: new Date(),
        },
        tags: [
          {
            id: '1',
            name: 'Vue',
            slug: 'vue',
            articleCount: 5,
            createdAt: new Date(),
          },
          {
            id: '2',
            name: 'TypeScript',
            slug: 'typescript',
            articleCount: 3,
            createdAt: new Date(),
          },
        ],
        status: 'published',
        viewCount: 100,
        likeCount: 10,
        commentCount: 5,
        seo: {
          title: '示例文章标题',
          keywords: 'Vue, TypeScript',
          description: '这是文章摘要',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
        publishedAt: new Date(),
      };

      currentArticle.value = mockArticle;
    } catch (error) {
      console.error('获取文章详情失败:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 创建文章
   */
  async function createArticle(data: Partial<Article>): Promise<Article> {
    try {
      loading.value = true;

      // TODO: 调用创建文章 API
      // const response = await articleApi.createArticle(data);
      // return response.data;

      // 模拟 API 响应
      const newArticle: Article = {
        id: Date.now().toString(),
        title: data.title || '',
        content: data.content || '',
        summary: data.summary || '',
        coverImage: data.coverImage,
        author: {
          id: '1',
          name: '博主',
        },
        categoryId: data.categoryId || '',
        category: data.category || {
          id: '',
          name: '',
          slug: '',
          articleCount: 0,
          createdAt: new Date(),
        },
        tags: data.tags || [],
        status: data.status || 'draft',
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        seo: data.seo || {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return newArticle;
    } catch (error) {
      console.error('创建文章失败:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 更新文章
   */
  async function updateArticle(id: string, data: Partial<Article>): Promise<Article> {
    try {
      loading.value = true;

      // TODO: 调用更新文章 API
      // const response = await articleApi.updateArticle(id, data);
      // return response.data;

      // 模拟 API 响应
      if (currentArticle.value && currentArticle.value.id === id) {
        currentArticle.value = {
          ...currentArticle.value,
          ...data,
          updatedAt: new Date(),
        };
        return currentArticle.value;
      }

      throw new Error('文章不存在');
    } catch (error) {
      console.error('更新文章失败:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 删除文章
   */
  async function deleteArticle(id: string): Promise<void> {
    try {
      loading.value = true;

      // TODO: 调用删除文章 API
      // await articleApi.deleteArticle(id);

      // 从列表中移除
      articles.value = articles.value.filter(article => article.id !== id);
      total.value -= 1;

      // 如果是当前文章，清空
      if (currentArticle.value?.id === id) {
        currentArticle.value = null;
      }
    } catch (error) {
      console.error('删除文章失败:', error);
      throw error;
    } finally {
      loading.value = false;
    }
  }

  /**
   * 点赞文章
   */
  async function likeArticle(id: string): Promise<void> {
    try {
      // TODO: 调用点赞 API
      // await articleApi.likeArticle(id);

      // 更新本地状态
      if (currentArticle.value?.id === id) {
        currentArticle.value.likeCount += 1;
      }

      const article = articles.value.find(a => a.id === id);
      if (article) {
        article.likeCount += 1;
      }
    } catch (error) {
      console.error('点赞文章失败:', error);
      throw error;
    }
  }

  /**
   * 增加文章浏览量
   */
  async function incrementViewCount(id: string): Promise<void> {
    try {
      // TODO: 调用增加浏览量 API
      // await articleApi.incrementViewCount(id);

      // 更新本地状态
      if (currentArticle.value?.id === id) {
        currentArticle.value.viewCount += 1;
      }

      const article = articles.value.find(a => a.id === id);
      if (article) {
        article.viewCount += 1;
      }
    } catch (error) {
      console.error('增加浏览量失败:', error);
      // 浏览量增加失败不抛出错误
    }
  }

  /**
   * 清空当前文章
   */
  function clearCurrentArticle(): void {
    currentArticle.value = null;
  }

  return {
    // 状态
    articles,
    currentArticle,
    total,
    loading,
    // 方法
    fetchArticles,
    fetchArticleById,
    createArticle,
    updateArticle,
    deleteArticle,
    likeArticle,
    incrementViewCount,
    clearCurrentArticle,
  };
});
