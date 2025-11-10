<template>
  <div class="markdown-editor-wrapper">
    <MdEditor
      v-model="content"
      :language="language"
      :theme="theme"
      :preview-theme="previewTheme"
      :code-theme="codeTheme"
      :toolbars="toolbars"
      :toolbars-exclude="toolbarsExclude"
      :on-upload-img="handleUploadImg"
      :on-save="handleSave"
      :placeholder="placeholder"
      :style="{ height: height + 'px' }"
      :show-code-row-number="showCodeRowNumber"
      :preview="preview"
      :html-preview="htmlPreview"
      @on-change="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * Markdown 编辑器组件
 * 
 * 功能特性:
 * - 实时预览: 支持编辑和预览同时显示
 * - 工具栏功能: 提供丰富的格式化工具（加粗、斜体、标题、列表、代码、链接、图片、表格等）
 * - 图片上传: 支持拖拽和粘贴上传图片
 * - 全屏编辑: 支持页面全屏和浏览器全屏两种模式
 * 
 * 使用示例:
 * <MarkdownEditor
 *   v-model="content"
 *   :height="600"
 *   @save="handleSave"
 *   @change="handleChange"
 * />
 */
import { ref, watch, computed } from 'vue'
import MdEditor from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import type { ToolbarNames, Themes } from 'md-editor-v3'
import { message } from 'ant-design-vue'
import { uploadImage } from '@/api/upload'

interface Props {
  modelValue?: string
  height?: number
  language?: 'zh-CN' | 'en-US'
  theme?: Themes
  previewTheme?: 'default' | 'github' | 'vuepress' | 'mk-cute' | 'smart-blue' | 'cyanosis'
  codeTheme?: 'atom' | 'a11y' | 'github' | 'gradient' | 'kimbie' | 'paraiso' | 'qtcreator' | 'stackoverflow'
  placeholder?: string
  showCodeRowNumber?: boolean
  preview?: boolean
  htmlPreview?: boolean
  toolbarsExclude?: ToolbarNames[]
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'save', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  height: 600,
  language: 'zh-CN',
  theme: 'light',
  previewTheme: 'default',
  codeTheme: 'atom',
  placeholder: '请输入内容...',
  showCodeRowNumber: true,
  preview: true,
  htmlPreview: false,
  toolbarsExclude: () => []
})

const emit = defineEmits<Emits>()

// 内部内容状态
const content = ref(props.modelValue)

// 监听外部值变化
watch(() => props.modelValue, (newVal) => {
  if (newVal !== content.value) {
    content.value = newVal
  }
})

// 监听内部值变化，同步到外部
watch(content, (newVal) => {
  emit('update:modelValue', newVal)
})

// 工具栏配置
const toolbars = computed<ToolbarNames[]>(() => {
  const defaultToolbars: ToolbarNames[] = [
    'bold',
    'underline',
    'italic',
    'strikeThrough',
    '-',
    'title',
    'sub',
    'sup',
    'quote',
    'unorderedList',
    'orderedList',
    'task',
    '-',
    'codeRow',
    'code',
    'link',
    'image',
    'table',
    'mermaid',
    'katex',
    '-',
    'revoke',
    'next',
    'save',
    '=',
    'pageFullscreen',
    'fullscreen',
    'preview',
    'htmlPreview',
    'catalog'
  ]
  
  return defaultToolbars.filter(toolbar => !props.toolbarsExclude.includes(toolbar))
})

// 处理内容变化
const handleChange = (value: string) => {
  emit('change', value)
}

// 处理保存
const handleSave = (value: string) => {
  emit('save', value)
  message.success('保存成功')
}

// 处理图片上传
const handleUploadImg = async (files: File[], callback: (urls: string[]) => void) => {
  try {
    const uploadPromises = files.map(file => uploadImage(file))
    const results = await Promise.all(uploadPromises)
    
    // 提取上传后的图片 URL (从 ApiResponse 中获取 data.url)
    const urls = results.map(result => result.data.url)
    
    // 调用回调函数，将 URL 插入到编辑器
    callback(urls)
    
    message.success('图片上传成功')
  } catch (error) {
    console.error('图片上传失败:', error)
    message.error('图片上传失败，请重试')
  }
}
</script>

<style scoped>
.markdown-editor-wrapper {
  width: 100%;
}

/* 自定义编辑器样式 */
:deep(.md-editor) {
  border-radius: 4px;
  border: 1px solid #d9d9d9;
}

:deep(.md-editor:hover) {
  border-color: #40a9ff;
}

:deep(.md-editor-dark) {
  border-color: #434343;
}

:deep(.md-editor-dark:hover) {
  border-color: #177ddc;
}
</style>
