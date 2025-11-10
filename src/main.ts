import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createHead } from '@vueuse/head'
import router from './router'
import { setupDirectives } from './directives'
import { setupGlobalErrorHandlers, globalErrorHandler } from './utils/errorHandler'
import './style.css'
import App from './App.vue'

// 创建 Pinia 实例
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

// 创建 Head 实例
const head = createHead()

// 创建应用实例
const app = createApp(App)

// 配置全局错误处理
app.config.errorHandler = globalErrorHandler

// 注册插件
app.use(pinia)
app.use(router)
app.use(head)

// 注册全局指令
setupDirectives(app)

// 设置全局错误监听器
setupGlobalErrorHandlers()

// 挂载应用
app.mount('#app')

// 初始化主题（确保在 DOM 挂载后立即应用主题）
import { useThemeStore } from './stores/theme'
const themeStore = useThemeStore()
themeStore.applyTheme()
