<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
    <div class="max-w-md w-full">
      <!-- 登录卡片 -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
        <!-- Logo 和标题 -->
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            欢迎回来
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            登录到您的博客账户
          </p>
        </div>

        <!-- 登录表单 -->
        <a-form
          :model="formState"
          :rules="rules"
          @finish="handleSubmit"
          layout="vertical"
        >
          <!-- 用户名 -->
          <a-form-item
            label="用户名"
            name="username"
            :validate-status="errors.username ? 'error' : ''"
            :help="errors.username"
          >
            <a-input
              v-model:value="formState.username"
              size="large"
              placeholder="请输入用户名"
              :prefix="h(UserOutlined)"
              @blur="validateField('username')"
            />
          </a-form-item>

          <!-- 密码 -->
          <a-form-item
            label="密码"
            name="password"
            :validate-status="errors.password ? 'error' : ''"
            :help="errors.password"
          >
            <a-input-password
              v-model:value="formState.password"
              size="large"
              placeholder="请输入密码"
              :prefix="h(LockOutlined)"
              @blur="validateField('password')"
            />
          </a-form-item>

          <!-- 记住我 -->
          <a-form-item>
            <div class="flex items-center justify-between">
              <a-checkbox v-model:checked="formState.remember">
                记住我
              </a-checkbox>
              <a href="#" class="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400">
                忘记密码？
              </a>
            </div>
          </a-form-item>

          <!-- 提交按钮 -->
          <a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              size="large"
              block
              :loading="loading"
            >
              登录
            </a-button>
          </a-form-item>

          <!-- 注册链接 -->
          <div class="text-center text-sm text-gray-600 dark:text-gray-400">
            还没有账户？
            <router-link
              to="/auth/register"
              class="text-blue-600 hover:text-blue-500 dark:text-blue-400 font-medium"
            >
              立即注册
            </router-link>
          </div>
        </a-form>
      </div>

      <!-- 返回首页 -->
      <div class="text-center mt-6">
        <router-link
          to="/"
          class="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
        >
          ← 返回首页
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, h } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue';
import { useUserStore } from '@/stores/user';
import { formRules } from '@/utils/validate';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

// 表单状态
const formState = reactive({
  username: '',
  password: '',
  remember: false,
});

// 加载状态
const loading = ref(false);

// 错误信息
const errors = reactive({
  username: '',
  password: '',
});

// 表单验证规则
const rules = {
  username: [
    formRules.required('请输入用户名'),
    formRules.username(),
  ],
  password: [
    formRules.required('请输入密码'),
    formRules.password(),
  ],
};

/**
 * 验证单个字段
 */
function validateField(field: 'username' | 'password') {
  errors[field] = '';
  
  if (field === 'username') {
    if (!formState.username) {
      errors.username = '请输入用户名';
    } else if (!/^[a-zA-Z0-9_]{4,16}$/.test(formState.username)) {
      errors.username = '用户名为4-16位字母、数字或下划线';
    }
  }
  
  if (field === 'password') {
    if (!formState.password) {
      errors.password = '请输入密码';
    } else if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/.test(formState.password)) {
      errors.password = '密码至少8位，需包含字母和数字';
    }
  }
}

/**
 * 处理表单提交
 */
async function handleSubmit() {
  // 验证所有字段
  validateField('username');
  validateField('password');
  
  // 如果有错误，不提交
  if (errors.username || errors.password) {
    return;
  }
  
  loading.value = true;
  
  try {
    // 调用登录方法
    await userStore.login({
      username: formState.username,
      password: formState.password,
    });
    
    message.success('登录成功！');
    
    // 获取重定向地址，默认跳转到首页
    const redirect = (route.query.redirect as string) || '/';
    
    // 如果用户是管理员，跳转到后台
    if (userStore.isAdmin) {
      router.push('/admin');
    } else {
      router.push(redirect);
    }
  } catch (error: any) {
    message.error(error.message || '登录失败，请检查用户名和密码');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
/* 自定义样式 */
:deep(.ant-input-affix-wrapper) {
  padding: 8px 11px;
}

:deep(.ant-input-password) {
  padding: 8px 11px;
}
</style>
