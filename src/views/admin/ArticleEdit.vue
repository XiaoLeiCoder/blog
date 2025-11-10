<template>
  <div class="article-edit-container p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">{{ isEdit ? '编辑文章' : '新建文章' }}</h1>
      <a-button @click="handleBack">返回</a-button>
    </div>

    <a-card>
      <a-form
        :model="formData"
        :rules="rules"
        :label-col="{ span: 3 }"
        :wrapper-col="{ span: 21 }"
        ref="formRef"
      >
        <!-- 标题 -->
        <a-form-item label="文章标题" name="title">
          <a-input
            v-model:value="formData.title"
            placeholder="请输入文章标题"
            size="large"
          />
        </a-form-item>

        <!-- 摘要 -->
        <a-form-item label="文章摘要" name="summary">
          <a-textarea
            v-model:value="formData.summary"
            placeholder="请输入文章摘要"
            :rows="3"
          />
        </a-form-item>

        <!-- 封面图 -->
        <a-form-item label="封面图" name="coverImage">
          <div class="flex items-start">
            <a-upload
              :show-upload-list="false"
              :before-upload="handleBeforeUpload"
              :custom-request="handleUpload"
              accept="image/*"
            >
              <a-button>
                <template #icon><UploadOutlined /></template>
                上传封面图
              </a-button>
            </a-upload>
            <div v-if="formData.coverImage" class="ml-4">
              <img
                :src="formData.coverImage"
                class="w-32 h-24 object-cover rounded"
              />
              <a-button
                type="link"
                danger
                size="small"
                @click="formData.coverImage = ''"
              >
                删除
              </a-button>
            </div>
          </div>
        </a-form-item>

        <!-- 分类 -->
        <a-form-item label="文章分类" name="categoryId">
          <a-select
            v-model:value="formData.categoryId"
            placeholder="请选择分类"
            style="width: 200px"
          >
            <a-select-option
              v-for="category in categories"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <!-- 标签 -->
        <a-form-item label="文章标签" name="tagIds">
          <a-select
            v-model:value="formData.tagIds"
            mode="multiple"
            placeholder="请选择标签"
            style="width: 400px"
          >
            <a-select-option v-for="tag in tags" :key="tag.id" :value="tag.id">
              {{ tag.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <!-- 文章内容 -->
        <a-form-item label="文章内容" name="content">
          <MarkdownEditor
            v-model="formData.content"
            :height="600"
            @save="handleSave"
          />
        </a-form-item>

        <!-- SEO 设置 -->
        <a-divider>SEO 设置</a-divider>

        <a-form-item label="SEO 标题" name="seoTitle">
          <a-input
            v-model:value="formData.seo.title"
            placeholder="留空则使用文章标题"
          />
        </a-form-item>

        <a-form-item label="SEO 关键词" name="seoKeywords">
          <a-input
            v-model:value="formData.seo.keywords"
            placeholder="多个关键词用逗号分隔"
          />
        </a-form-item>

        <a-form-item label="SEO 描述" name="seoDescription">
          <a-textarea
            v-model:value="formData.seo.description"
            placeholder="留空则使用文章摘要"
            :rows="2"
          />
        </a-form-item>

        <!-- 发布状态 -->
        <a-form-item label="发布状态" name="status">
          <a-radio-group v-model:value="formData.status">
            <a-radio value="draft">保存为草稿</a-radio>
            <a-radio value="published">立即发布</a-radio>
          </a-radio-group>
        </a-form-item>

        <!-- 操作按钮 -->
        <a-form-item :wrapper-col="{ offset: 3, span: 21 }">
          <a-space>
            <a-button type="primary" size="large" @click="handleSubmit" :loading="submitting">
              {{ isEdit ? '更新文章' : '发布文章' }}
            </a-button>
            <a-button size="large" @click="handleBack">取消</a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { UploadOutlined } from '@ant-design/icons-vue';
import {
  getArticleById,
  createArticle,
  updateArticle,
  getCategoryList,
  getTagList,
} from '@/api';
import type { Category, Tag } from '@/types';
import type { ArticleFormData } from '@/api/article';
import { uploadImage } from '@/api/upload';
import MarkdownEditor from '@/components/article/MarkdownEditor.vue';

const route = useRoute();
const router = useRouter();
const formRef = ref();

// 是否编辑模式
const isEdit = computed(() => !!route.params.id);

// 表单数据
const formData = reactive<ArticleFormData>({
  title: '',
  content: '',
  summary: '',
  coverImage: '',
  categoryId: '',
  tagIds: [],
  status: 'draft',
  seo: {
    title: '',
    keywords: '',
    description: '',
  },
});

// 分类和标签
const categories = ref<Category[]>([]);
const tags = ref<Tag[]>([]);
const submitting = ref(false);

// 表单验证规则
const rules = {
  title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
  summary: [{ required: true, message: '请输入文章摘要', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }],
};

// 加载文章详情
const loadArticle = async () => {
  if (!isEdit.value) return;

  try {
    const res = await getArticleById(route.params.id as string);
    if (res.code === 200) {
      const article = res.data;
      formData.title = article.title;
      formData.content = article.content;
      formData.summary = article.summary;
      formData.coverImage = article.coverImage || '';
      formData.categoryId = article.categoryId;
      formData.tagIds = article.tags.map(tag => tag.id);
      formData.status = article.status;
      formData.seo = article.seo || { title: '', keywords: '', description: '' };
    }
  } catch (error) {
    message.error('加载文章失败');
  }
};

// 加载分类列表
const loadCategories = async () => {
  try {
    const res = await getCategoryList();
    if (res.code === 200) {
      categories.value = res.data;
    }
  } catch (error) {
    console.error('加载分类列表失败', error);
  }
};

// 加载标签列表
const loadTags = async () => {
  try {
    const res = await getTagList();
    if (res.code === 200) {
      tags.value = res.data;
    }
  } catch (error) {
    console.error('加载标签列表失败', error);
  }
};

// 上传前验证
const handleBeforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    message.error('只能上传图片文件！');
    return false;
  }
  const isLt5M = file.size / 1024 / 1024 < 5;
  if (!isLt5M) {
    message.error('图片大小不能超过 5MB！');
    return false;
  }
  return true;
};

// 上传图片
const handleUpload = async (options: any) => {
  const { file } = options;
  try {
    const res = await uploadImage(file);
    if (res.code === 200) {
      formData.coverImage = res.data.url;
      message.success('上传成功');
    }
  } catch (error) {
    message.error('上传失败');
  }
};

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate();
    submitting.value = true;

    const data: ArticleFormData = {
      ...formData,
    };

    if (isEdit.value) {
      const res = await updateArticle(route.params.id as string, data);
      if (res.code === 200) {
        message.success('更新成功');
        router.push('/admin/articles');
      }
    } else {
      const res = await createArticle(data);
      if (res.code === 200) {
        message.success('创建成功');
        router.push('/admin/articles');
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

// 返回
const handleBack = () => {
  router.push('/admin/articles');
};

// 处理编辑器保存 (Ctrl+S)
const handleSave = (content: string) => {
  formData.content = content;
  message.success('内容已保存到编辑器');
};

onMounted(() => {
  loadCategories();
  loadTags();
  loadArticle();
});
</script>

<style scoped>
.article-edit-container {
  background: #f0f2f5;
  min-height: 100vh;
}
</style>
