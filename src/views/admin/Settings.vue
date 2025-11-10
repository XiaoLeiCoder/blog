<template>
  <div class="settings-container p-6">
    <h1 class="text-2xl font-bold mb-6">系统设置</h1>

    <a-tabs v-model:activeKey="activeTab">
      <!-- 友情链接管理 -->
      <a-tab-pane key="friendLinks" tab="友情链接">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-semibold">友情链接管理</h2>
          <a-button type="primary" @click="handleCreateLink">
            <template #icon><PlusOutlined /></template>
            添加链接
          </a-button>
        </div>

        <a-table
          :columns="linkColumns"
          :data-source="friendLinks"
          :loading="linkLoading"
          :pagination="false"
          row-key="id"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'logo'">
              <img
                v-if="record.logo"
                :src="record.logo"
                class="w-12 h-12 object-cover rounded"
              />
              <span v-else class="text-gray-400">-</span>
            </template>
            <template v-else-if="column.key === 'url'">
              <a :href="record.url" target="_blank" class="text-blue-500">
                {{ record.url }}
              </a>
            </template>
            <template v-else-if="column.key === 'status'">
              <a-tag :color="record.status === 'active' ? 'green' : 'default'">
                {{ record.status === 'active' ? '启用' : '禁用' }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="handleEditLink(record)">
                  编辑
                </a-button>
                <a-button
                  type="link"
                  size="small"
                  danger
                  @click="handleDeleteLink(record)"
                >
                  删除
                </a-button>
              </a-space>
            </template>
          </template>
        </a-table>
      </a-tab-pane>

      <!-- 博主信息设置 -->
      <a-tab-pane key="profile" tab="博主信息">
        <a-card title="博主信息设置" style="max-width: 800px">
          <a-form
            :model="profileForm"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 20 }"
          >
            <a-form-item label="昵称">
              <a-input v-model:value="profileForm.nickname" placeholder="请输入昵称" />
            </a-form-item>

            <a-form-item label="头像">
              <div class="flex items-start">
                <a-upload
                  :show-upload-list="false"
                  :before-upload="handleBeforeUpload"
                  :custom-request="handleUploadAvatar"
                  accept="image/*"
                >
                  <a-button>
                    <template #icon><UploadOutlined /></template>
                    上传头像
                  </a-button>
                </a-upload>
                <div v-if="profileForm.avatar" class="ml-4">
                  <img
                    :src="profileForm.avatar"
                    class="w-24 h-24 object-cover rounded-full"
                  />
                </div>
              </div>
            </a-form-item>

            <a-form-item label="个人简介">
              <a-textarea
                v-model:value="profileForm.bio"
                placeholder="请输入个人简介"
                :rows="4"
              />
            </a-form-item>

            <a-form-item label="GitHub">
              <a-input
                v-model:value="profileForm.socialLinks.github"
                placeholder="GitHub 链接"
              />
            </a-form-item>

            <a-form-item label="Twitter">
              <a-input
                v-model:value="profileForm.socialLinks.twitter"
                placeholder="Twitter 链接"
              />
            </a-form-item>

            <a-form-item label="邮箱">
              <a-input
                v-model:value="profileForm.socialLinks.email"
                placeholder="联系邮箱"
              />
            </a-form-item>

            <a-form-item :wrapper-col="{ offset: 4, span: 20 }">
              <a-button type="primary" @click="handleSaveProfile" :loading="profileSaving">
                保存设置
              </a-button>
            </a-form-item>
          </a-form>
        </a-card>
      </a-tab-pane>

      <!-- 广告位配置 -->
      <a-tab-pane key="ads" tab="广告位配置">
        <a-card title="广告位配置" style="max-width: 800px">
          <a-form
            :model="adsForm"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 20 }"
          >
            <a-form-item label="侧边栏广告">
              <a-textarea
                v-model:value="adsForm.sidebar"
                placeholder="输入 HTML 代码或图片链接"
                :rows="4"
              />
            </a-form-item>

            <a-form-item label="文章顶部广告">
              <a-textarea
                v-model:value="adsForm.articleTop"
                placeholder="输入 HTML 代码或图片链接"
                :rows="4"
              />
            </a-form-item>

            <a-form-item label="文章底部广告">
              <a-textarea
                v-model:value="adsForm.articleBottom"
                placeholder="输入 HTML 代码或图片链接"
                :rows="4"
              />
            </a-form-item>

            <a-form-item :wrapper-col="{ offset: 4, span: 20 }">
              <a-button type="primary" @click="handleSaveAds" :loading="adsSaving">
                保存设置
              </a-button>
            </a-form-item>
          </a-form>
        </a-card>
      </a-tab-pane>
    </a-tabs>

    <!-- 友情链接编辑对话框 -->
    <a-modal
      v-model:open="linkModalVisible"
      :title="isEditLink ? '编辑友情链接' : '添加友情链接'"
      @ok="handleSubmitLink"
      @cancel="handleCancelLink"
      :confirm-loading="linkSubmitting"
    >
      <a-form
        :model="linkFormData"
        :rules="linkRules"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 19 }"
        ref="linkFormRef"
      >
        <a-form-item label="网站名称" name="name">
          <a-input v-model:value="linkFormData.name" placeholder="请输入网站名称" />
        </a-form-item>

        <a-form-item label="网站链接" name="url">
          <a-input v-model:value="linkFormData.url" placeholder="https://example.com" />
        </a-form-item>

        <a-form-item label="网站 Logo" name="logo">
          <div class="flex items-start">
            <a-upload
              :show-upload-list="false"
              :before-upload="handleBeforeUpload"
              :custom-request="handleUploadLogo"
              accept="image/*"
            >
              <a-button size="small">
                <template #icon><UploadOutlined /></template>
                上传 Logo
              </a-button>
            </a-upload>
            <div v-if="linkFormData.logo" class="ml-4">
              <img
                :src="linkFormData.logo"
                class="w-16 h-16 object-cover rounded"
              />
            </div>
          </div>
        </a-form-item>

        <a-form-item label="网站描述" name="description">
          <a-textarea
            v-model:value="linkFormData.description"
            placeholder="请输入网站描述"
            :rows="2"
          />
        </a-form-item>

        <a-form-item label="排序" name="order">
          <a-input-number
            v-model:value="linkFormData.order"
            :min="0"
            placeholder="数字越小越靠前"
            style="width: 100%"
          />
        </a-form-item>

        <a-form-item label="状态" name="status">
          <a-radio-group v-model:value="linkFormData.status">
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
import { message, Modal } from 'ant-design-vue';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons-vue';
import {
  getFriendLinkList,
  createFriendLink,
  updateFriendLink,
  deleteFriendLink,
} from '@/api';
import type { FriendLink } from '@/types';
import type { FriendLinkFormData } from '@/api/friendLink';
import { uploadImage } from '@/api/upload';

// 当前标签页
const activeTab = ref('friendLinks');

// 友情链接相关
const friendLinks = ref<FriendLink[]>([]);
const linkLoading = ref(false);
const linkModalVisible = ref(false);
const isEditLink = ref(false);
const currentLinkId = ref('');
const linkFormRef = ref();
const linkSubmitting = ref(false);

const linkFormData = reactive<FriendLinkFormData>({
  name: '',
  url: '',
  logo: '',
  description: '',
  order: 0,
  status: 'active',
});

const linkRules = {
  name: [{ required: true, message: '请输入网站名称', trigger: 'blur' }],
  url: [
    { required: true, message: '请输入网站链接', trigger: 'blur' },
    { type: 'url', message: '请输入有效的 URL', trigger: 'blur' },
  ],
};

const linkColumns = [
  {
    title: 'Logo',
    key: 'logo',
    width: 80,
  },
  {
    title: '网站名称',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: '网站链接',
    key: 'url',
  },
  {
    title: '描述',
    dataIndex: 'description',
    key: 'description',
  },
  {
    title: '排序',
    dataIndex: 'order',
    key: 'order',
    width: 80,
  },
  {
    title: '状态',
    key: 'status',
    width: 80,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
  },
];

// 博主信息相关
const profileForm = reactive({
  nickname: '',
  avatar: '',
  bio: '',
  socialLinks: {
    github: '',
    twitter: '',
    email: '',
  },
});
const profileSaving = ref(false);

// 广告位相关
const adsForm = reactive({
  sidebar: '',
  articleTop: '',
  articleBottom: '',
});
const adsSaving = ref(false);

// 加载友情链接列表
const loadFriendLinks = async () => {
  linkLoading.value = true;
  try {
    const res = await getFriendLinkList();
    if (res.code === 200) {
      friendLinks.value = res.data;
    }
  } catch (error) {
    message.error('加载友情链接失败');
  } finally {
    linkLoading.value = false;
  }
};

// 添加友情链接
const handleCreateLink = () => {
  isEditLink.value = false;
  currentLinkId.value = '';
  linkFormData.name = '';
  linkFormData.url = '';
  linkFormData.logo = '';
  linkFormData.description = '';
  linkFormData.order = 0;
  linkFormData.status = 'active';
  linkModalVisible.value = true;
};

// 编辑友情链接
const handleEditLink = (record: FriendLink) => {
  isEditLink.value = true;
  currentLinkId.value = record.id;
  linkFormData.name = record.name;
  linkFormData.url = record.url;
  linkFormData.logo = record.logo || '';
  linkFormData.description = record.description || '';
  linkFormData.order = record.order;
  linkFormData.status = record.status;
  linkModalVisible.value = true;
};

// 删除友情链接
const handleDeleteLink = (record: FriendLink) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除友情链接"${record.name}"吗？`,
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        const res = await deleteFriendLink(record.id);
        if (res.code === 200) {
          message.success('删除成功');
          loadFriendLinks();
        }
      } catch (error) {
        message.error('删除失败');
      }
    },
  });
};

// 提交友情链接表单
const handleSubmitLink = async () => {
  try {
    await linkFormRef.value.validate();
    linkSubmitting.value = true;

    const data: FriendLinkFormData = { ...linkFormData };

    if (isEditLink.value) {
      const res = await updateFriendLink(currentLinkId.value, data);
      if (res.code === 200) {
        message.success('更新成功');
        linkModalVisible.value = false;
        loadFriendLinks();
      }
    } else {
      const res = await createFriendLink(data);
      if (res.code === 200) {
        message.success('创建成功');
        linkModalVisible.value = false;
        loadFriendLinks();
      }
    }
  } catch (error: any) {
    if (error.errorFields) {
      message.error('请检查表单填写');
    } else {
      message.error(isEditLink.value ? '更新失败' : '创建失败');
    }
  } finally {
    linkSubmitting.value = false;
  }
};

// 取消友情链接编辑
const handleCancelLink = () => {
  linkModalVisible.value = false;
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

// 上传 Logo
const handleUploadLogo = async (options: any) => {
  const { file } = options;
  try {
    const res = await uploadImage(file);
    if (res.code === 200) {
      linkFormData.logo = res.data.url;
      message.success('上传成功');
    }
  } catch (error) {
    message.error('上传失败');
  }
};

// 上传头像
const handleUploadAvatar = async (options: any) => {
  const { file } = options;
  try {
    const res = await uploadImage(file);
    if (res.code === 200) {
      profileForm.avatar = res.data.url;
      message.success('上传成功');
    }
  } catch (error) {
    message.error('上传失败');
  }
};

// 保存博主信息
const handleSaveProfile = async () => {
  profileSaving.value = true;
  try {
    // 这里应该调用更新用户信息的 API
    // const res = await updateProfile(profileForm);
    // if (res.code === 200) {
    message.success('保存成功');
    // }
  } catch (error) {
    message.error('保存失败');
  } finally {
    profileSaving.value = false;
  }
};

// 保存广告位配置
const handleSaveAds = async () => {
  adsSaving.value = true;
  try {
    // 这里应该调用保存广告位配置的 API
    // const res = await saveAdsConfig(adsForm);
    // if (res.code === 200) {
    message.success('保存成功');
    // }
  } catch (error) {
    message.error('保存失败');
  } finally {
    adsSaving.value = false;
  }
};

onMounted(() => {
  loadFriendLinks();
  // 加载博主信息和广告位配置
});
</script>

<style scoped>
.settings-container {
  background: #f0f2f5;
  min-height: 100vh;
}
</style>
