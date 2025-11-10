# Composables 使用指南

本目录包含了博客系统的可组合函数（Composables），提供了主题切换、字体调整和响应式检测等功能。

## useTheme - 主题切换

提供浅色/深色主题切换功能。

### 使用示例

```vue
<script setup lang="ts">
import { useTheme } from '@/composables/useTheme';

const { mode, isDark, isLight, toggleTheme, setThemeMode } = useTheme();
</script>

<template>
  <div>
    <p>当前主题: {{ mode }}</p>
    <button @click="toggleTheme">切换主题</button>
    <button @click="setThemeMode('light')">浅色模式</button>
    <button @click="setThemeMode('dark')">深色模式</button>
  </div>
</template>
```

### API

- `mode`: 当前主题模式 ('light' | 'dark')
- `isDark`: 是否为深色模式
- `isLight`: 是否为浅色模式
- `toggleTheme()`: 切换主题
- `setThemeMode(mode)`: 设置指定主题

## useFontSize - 字体大小调整

提供字体大小调整功能，支持小、中、大三档。

### 使用示例

```vue
<script setup lang="ts">
import { useFontSize } from '@/composables/useFontSize';

const { 
  fontSize, 
  isSmall, 
  isMedium, 
  isLarge,
  setFontSize, 
  increaseFontSize, 
  decreaseFontSize,
  resetFontSize 
} = useFontSize();
</script>

<template>
  <div>
    <p>当前字体: {{ fontSize }}</p>
    <button @click="decreaseFontSize" :disabled="isSmall">A-</button>
    <button @click="increaseFontSize" :disabled="isLarge">A+</button>
    <button @click="resetFontSize">重置</button>
  </div>
</template>
```

### API

- `fontSize`: 当前字体大小 ('small' | 'medium' | 'large')
- `isSmall`: 是否为小字体
- `isMedium`: 是否为中等字体
- `isLarge`: 是否为大字体
- `setFontSize(size)`: 设置字体大小
- `increaseFontSize()`: 增大字体
- `decreaseFontSize()`: 减小字体
- `resetFontSize()`: 重置为中等字体

## useResponsive - 响应式检测

提供屏幕尺寸检测和响应式状态。

### 使用示例

```vue
<script setup lang="ts">
import { useResponsive } from '@/composables/useResponsive';

const { 
  windowWidth,
  isMobile, 
  isTablet, 
  isDesktop,
  isGreaterOrEqual,
  isLessThan,
  isBetween,
  breakpoints
} = useResponsive();
</script>

<template>
  <div>
    <p>窗口宽度: {{ windowWidth }}px</p>
    <p v-if="isMobile">移动设备</p>
    <p v-if="isTablet">平板设备</p>
    <p v-if="isDesktop">桌面设备</p>
    
    <!-- 条件渲染 -->
    <div v-if="isGreaterOrEqual('md')">
      在中等屏幕及以上显示
    </div>
    
    <div v-if="isBetween('md', 'lg')">
      仅在平板尺寸显示
    </div>
  </div>
</template>
```

### API

- `windowWidth`: 当前窗口宽度
- `isMobile`: 是否为移动设备 (< 768px)
- `isTablet`: 是否为平板设备 (768px - 1024px)
- `isDesktop`: 是否为桌面设备 (>= 1024px)
- `isGreaterOrEqual(breakpoint)`: 是否大于等于指定断点
- `isLessThan(breakpoint)`: 是否小于指定断点
- `isBetween(min, max)`: 是否在指定断点范围内
- `breakpoints`: 断点定义对象

### 断点定义

```typescript
{
  sm: 640,   // 手机横屏
  md: 768,   // 平板
  lg: 1024,  // 小屏电脑
  xl: 1280,  // 桌面
  '2xl': 1536 // 大屏
}
```

## CSS 变量

系统定义了以下 CSS 变量，可在样式中直接使用：

### 颜色变量

```css
/* 背景色 */
--bg-primary
--bg-secondary
--bg-tertiary

/* 文字颜色 */
--text-primary
--text-secondary
--text-tertiary

/* 边框颜色 */
--border-color
--border-color-light

/* 主题色 */
--primary-color
--primary-color-hover
--primary-color-active

/* 状态色 */
--success-color
--warning-color
--error-color

/* 阴影 */
--shadow-sm
--shadow-md
--shadow-lg
```

### 字体变量

```css
--font-size-base  /* 基础字体大小，会根据用户设置自动调整 */
```

### 使用示例

```vue
<style scoped>
.my-component {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  font-size: var(--font-size-base);
}

.my-button {
  background-color: var(--primary-color);
  box-shadow: var(--shadow-md);
}

.my-button:hover {
  background-color: var(--primary-color-hover);
}
</style>
```

## 响应式样式类

系统提供了一系列响应式工具类：

### 布局类

- `.container`: 响应式容器
- `.grid-responsive`: 响应式网格（移动端1列，平板2列，桌面3列）
- `.article-layout`: 文章布局（自动适配侧边栏）

### 显示/隐藏类

- `.hide-mobile`: 移动端隐藏
- `.show-mobile`: 仅移动端显示
- `.sidebar`: 平板及以上显示
- `.nav-menu`: 平板及以上显示

### 组件类

- `.card-responsive`: 响应式卡片
- `.btn-responsive`: 响应式按钮
- `.form-responsive`: 响应式表单
- `.article-content`: 响应式文章内容
- `.pagination`: 响应式分页

### 使用示例

```vue
<template>
  <div class="container">
    <div class="grid-responsive">
      <div class="card-responsive">卡片1</div>
      <div class="card-responsive">卡片2</div>
      <div class="card-responsive">卡片3</div>
    </div>
    
    <div class="hide-mobile">
      这段内容在移动端隐藏
    </div>
    
    <div class="show-mobile">
      这段内容仅在移动端显示
    </div>
  </div>
</template>
```

## 预制组件

系统提供了两个预制的控制组件：

### ThemeToggle - 主题切换按钮

```vue
<template>
  <ThemeToggle />
</template>

<script setup lang="ts">
import ThemeToggle from '@/components/common/ThemeToggle.vue';
</script>
```

### FontSizeControl - 字体大小控制

```vue
<template>
  <FontSizeControl />
</template>

<script setup lang="ts">
import FontSizeControl from '@/components/common/FontSizeControl.vue';
</script>
```

## 最佳实践

1. **使用 CSS 变量**: 始终使用系统定义的 CSS 变量，确保主题切换正常工作
2. **响应式优先**: 优先使用系统提供的响应式类，减少自定义媒体查询
3. **性能优化**: `useResponsive` 已内置防抖优化，避免频繁触发
4. **状态持久化**: 主题和字体设置会自动保存到 localStorage
5. **渐进增强**: 确保在 JavaScript 禁用时，页面仍能正常显示（使用默认浅色主题）
