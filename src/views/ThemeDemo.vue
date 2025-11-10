<template>
  <div class="theme-demo container section-padding">
    <div class="demo-header">
      <h1 class="heading-1">主题和样式演示</h1>
      <p class="text-secondary">测试主题切换、字体调整和响应式布局功能</p>
    </div>

    <!-- 控制面板 -->
    <div class="control-panel card-responsive">
      <h2 class="heading-3">控制面板</h2>
      
      <div class="controls">
        <div class="control-group">
          <label>主题模式:</label>
          <div class="control-buttons">
            <ThemeToggle />
            <span class="control-label">当前: {{ mode }}</span>
          </div>
        </div>

        <div class="control-group">
          <label>字体大小:</label>
          <div class="control-buttons">
            <FontSizeControl />
          </div>
        </div>

        <div class="control-group">
          <label>屏幕信息:</label>
          <div class="screen-info">
            <p>宽度: {{ windowWidth }}px</p>
            <p v-if="isMobile">📱 移动设备</p>
            <p v-if="isTablet">📱 平板设备</p>
            <p v-if="isDesktop">💻 桌面设备</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 颜色演示 -->
    <div class="color-demo card-responsive">
      <h2 class="heading-3">颜色变量演示</h2>
      <div class="grid-responsive">
        <div class="color-box" style="background-color: var(--bg-primary)">
          <span>主背景</span>
        </div>
        <div class="color-box" style="background-color: var(--bg-secondary)">
          <span>次背景</span>
        </div>
        <div class="color-box" style="background-color: var(--primary-color)">
          <span>主题色</span>
        </div>
        <div class="color-box" style="background-color: var(--success-color)">
          <span>成功色</span>
        </div>
        <div class="color-box" style="background-color: var(--warning-color)">
          <span>警告色</span>
        </div>
        <div class="color-box" style="background-color: var(--error-color)">
          <span>错误色</span>
        </div>
      </div>
    </div>

    <!-- 文字演示 -->
    <div class="text-demo card-responsive">
      <h2 class="heading-3">文字样式演示</h2>
      <h1 class="heading-1">一级标题 Heading 1</h1>
      <h2 class="heading-2">二级标题 Heading 2</h2>
      <h3 class="heading-3">三级标题 Heading 3</h3>
      <p style="color: var(--text-primary)">主要文字颜色</p>
      <p style="color: var(--text-secondary)">次要文字颜色</p>
      <p style="color: var(--text-tertiary)">第三级文字颜色</p>
    </div>

    <!-- 响应式网格演示 -->
    <div class="grid-demo">
      <h2 class="heading-3">响应式网格演示</h2>
      <div class="grid-responsive">
        <div class="card-responsive">
          <h3>卡片 1</h3>
          <p>这是一个响应式卡片，会根据屏幕大小自动调整布局。</p>
        </div>
        <div class="card-responsive">
          <h3>卡片 2</h3>
          <p>移动端显示1列，平板显示2列，桌面显示3列。</p>
        </div>
        <div class="card-responsive">
          <h3>卡片 3</h3>
          <p>尝试调整浏览器窗口大小查看效果。</p>
        </div>
        <div class="card-responsive">
          <h3>卡片 4</h3>
          <p>所有样式都使用CSS变量，支持主题切换。</p>
        </div>
        <div class="card-responsive">
          <h3>卡片 5</h3>
          <p>字体大小会根据用户设置自动调整。</p>
        </div>
        <div class="card-responsive">
          <h3>卡片 6</h3>
          <p>完全响应式设计，适配所有设备。</p>
        </div>
      </div>
    </div>

    <!-- 按钮演示 -->
    <div class="button-demo card-responsive">
      <h2 class="heading-3">按钮样式演示</h2>
      <div class="button-group">
        <button class="btn-responsive btn-primary">主要按钮</button>
        <button class="btn-responsive btn-secondary">次要按钮</button>
        <button class="btn-responsive btn-success">成功按钮</button>
        <button class="btn-responsive btn-warning">警告按钮</button>
        <button class="btn-responsive btn-error">错误按钮</button>
      </div>
    </div>

    <!-- 表单演示 -->
    <div class="form-demo card-responsive">
      <h2 class="heading-3">表单样式演示</h2>
      <form class="form-responsive">
        <div class="form-group">
          <label>用户名</label>
          <input type="text" placeholder="请输入用户名" />
        </div>
        <div class="form-group">
          <label>邮箱</label>
          <input type="email" placeholder="请输入邮箱" />
        </div>
        <div class="form-group">
          <label>留言</label>
          <textarea rows="4" placeholder="请输入留言内容"></textarea>
        </div>
        <button type="submit" class="btn-responsive btn-primary">提交</button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTheme } from '@/composables/useTheme';
import { useResponsive } from '@/composables/useResponsive';
import ThemeToggle from '@/components/common/ThemeToggle.vue';
import FontSizeControl from '@/components/common/FontSizeControl.vue';

const { mode } = useTheme();
const { windowWidth, isMobile, isTablet, isDesktop } = useResponsive();
</script>

<style scoped>
.theme-demo {
  padding: 2rem 0;
}

.demo-header {
  text-align: center;
  margin-bottom: 3rem;
}

.demo-header h1 {
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.demo-header p {
  color: var(--text-secondary);
}

.control-panel {
  margin-bottom: 2rem;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 1rem;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.control-group label {
  font-weight: 600;
  color: var(--text-primary);
}

.control-buttons {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.control-label {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.screen-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.screen-info p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.color-demo,
.text-demo,
.grid-demo,
.button-demo,
.form-demo {
  margin-bottom: 2rem;
}

.color-box {
  padding: 2rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100px;
  border: 1px solid var(--border-color);
}

.color-box span {
  color: white;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.text-demo h1,
.text-demo h2,
.text-demo h3,
.text-demo p {
  margin: 0.5rem 0;
}

.button-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.btn-primary {
  background-color: var(--primary-color);
  color: white;
}

.btn-primary:hover {
  background-color: var(--primary-color-hover);
}

.btn-secondary {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-success {
  background-color: var(--success-color);
  color: white;
}

.btn-warning {
  background-color: var(--warning-color);
  color: white;
}

.btn-error {
  background-color: var(--error-color);
  color: white;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: var(--text-primary);
}

@media (min-width: 768px) {
  .controls {
    flex-direction: row;
    justify-content: space-between;
  }

  .control-group {
    flex: 1;
  }
}
</style>
