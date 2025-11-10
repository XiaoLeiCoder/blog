<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4 py-12">
    <div class="max-w-md w-full">
      <!-- 注册卡片 -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
        <!-- Logo 和标题 -->
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            创建账户
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            加入我们，开始您的博客之旅
          </p>
        </div>

        <!-- 注册表单 -->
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
              placeholder="4-16位字母、数字或下划线"
              :prefix="h(UserOutlined)"
              @blur="validateField('username')"
            />
          </a-form-item>

          <!-- 昵称 -->
          <a-form-item
            label="昵称"
            name="nickname"
            :validate-status="errors.nickname ? 'error' : ''"
            :help="errors.nickname"
          >
            <a-input
              v-model:value="formState.nickname"
              size="large"
              placeholder="请输入昵称"
              :prefix="h(SmileOutlined)"
              @blur="validateField('nickname')"
            />
          </a-form-item>

          <!-- 邮箱 -->
          <a-form-item
            label="邮箱"
            name="email"
            :validate-status="errors.email ? 'error' : ''"
            :help="errors.email"
          >
            <a-input
              v-model:value="formState.email"
              size="large"
              placeholder="请输入邮箱地址"
              :prefix="h(MailOutlined)"
              @blur="validateField('email')"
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
              placeholder="至少8位，需包含字母和数字"
              :prefix="h(LockOutlined)"
              @blur="validateField('password')"
            />
          </a-form-item>

          <!-- 确认密码 -->
          <a-form-item
            label="确认密码"
            name="confirmPassword"
            :validate-status="errors.confirmPassword ? 'error' : ''"
            :help="errors.confirmPassword"
          >
            <a-input-password
              v-model:value="formState.confirmPassword"
              size="large"
              placeholder="请再次输入密码"
              :prefix="h(LockOutlined)"
              @blur="validateField('confirmPassword')"
            />
          </a-form-item>

          <!-- 同意条款 -->
          <a-form-item
            name="agree"
            :validate-status="errors.agree ? 'error' : ''"
            :help="errors.agree"
          >
            <a-checkbox v-model:checked="formState.agree">
              我已阅读并同意
              <a href="#" class="text-blue-600 hover:text-blue-500 dark:text-blue-400">
                用户协议
              </a>
              和
              <a href="#" class="text-blue-600 hover:text-blue-500 dark:text-blue-400">
                隐私政策
              </a>
            </a-checkbox>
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
              注册
            </a-button>
          </a-form-item>

          <!-- 登录链接 -->
          <div class="text-center text-sm text-gray-600 dark:text-gray-400">
            已有账户？
            <router-link
              to="/auth/login"
              class="text-blue-600 hover:text-blue-500 dark:text-blue-400 font-medium"
            >
              立即登录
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
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { UserOutlined, LockOutlined, MailOutlined, SmileOutlined } from '@ant-design/icons-vue';
import { useUserStore } from '@/stores/user';
import { formRules, validateEmail, validateUsername, validatePassword } from '@/utils/validate';

const router = useRouter();
const userStore = useUserStore();

// 表单状态
const formState = reactive({
  username: '',
  nickname: '',
  email: '',
  password: '',
  confirmPassword: '',
  agree: false,
});

// 加载状态
const loading = ref(false);

// 错误信息
const errors = reactive({
  username: '',
  nickname: '',
  email: '',
  password: '',
  confirmPassword: '',
  agree: '',
});

// 表单验证规则
const rules = {
  username: [
    formRules.required('请输入用户名'),
    formRules.username(),
  ],
  nickname: [
    formRules.required('请输入昵称'),
    formRules.length(2, 20, '昵称长度应在2-20个字符之间'),
  ],
  email: [
    formRules.required('请输入邮箱'),
    formRules.email(),
  ],
  password: [
    formRules.required('请输入密码'),
    formRules.password(),
  ],
  confirmPassword: [
    formRules.required('请确认密码'),
  ],
  agree: [
    formRules.required('请阅读并同意用户协议和隐私政策'),
  ],
};

/**
 * 验证单个字段
 */
function validateField(field: keyof typeof errors) {
  errors[field] = '';
  
  switch (field) {
    case 'username':
      if (!formState.username) {
        errors.username = '请输入用户名';
      } else if (!validateUsername(formState.username)) {
        errors.username = '用户名为4-16位字母、数字或下划线';
      }
      break;
      
    case 'nickname':
      if (!formState.nickname) {
        errors.nickname = '请输入昵称';
      } else if (formState.nickname.trim().length < 2 || formState.nickname.trim().length > 20) {
        errors.nickname = '昵称长度应在2-20个字符之间';
      }
      break;
      
    case 'email':
      if (!formState.email) {
        errors.email = '请输入邮箱';
      } else if (!validateEmail(formState.email)) {
        errors.email = '请输入有效的邮箱地址';
      }
      break;
      
    case 'password':
      if (!formState.password) {
        errors.password = '请输入密码';
      } else if (!validatePassword(formState.password)) {
        errors.password = '密码至少8位，需包含字母和数字';
      }
      // 如果确认密码已填写，重新验证确认密码
      if (formState.confirmPassword) {
        validateField('confirmPassword');
      }
      break;
      
    case 'confirmPassword':
      if (!formState.confirmPassword) {
        errors.confirmPassword = '请确认密码';
      } else if (formState.password !== formState.confirmPassword) {
        errors.confirmPassword = '两次输入的密码不一致';
      }
      break;
      
    case 'agree':
      if (!formState.agree) {
        errors.agree = '请阅读并同意用户协议和隐私政策';
      }
      break;
  }
}

/**
 * 验证所有字段
 */
function validateAllFields(): boolean {
  validateField('username');
  validateField('nickname');
  validateField('email');
  validateField('password');
  validateField('confirmPassword');
  
  if (!formState.agree) {
    errors.agree = '请阅读并同意用户协议和隐私政策';
  }
  
  return !Object.values(errors).some(error => error !== '');
}

/**
 * 处理表单提交
 */
async function handleSubmit() {
  // 验证所有字段
  if (!validateAllFields()) {
    return;
  }
  
  loading.value = true;
  
  try {
    // 调用注册方法
    await userStore.register({
      username: formState.username,
      nickname: formState.nickname,
      email: formState.email,
      password: formState.password,
    });
    
    message.success('注册成功！欢迎加入');
    
    // 注册成功后跳转到首页
    router.push('/');
  } catch (error: any) {
    message.error(error.message || '注册失败，请稍后重试');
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
