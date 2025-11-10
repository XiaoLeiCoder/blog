// 主题状态管理
import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import { getStorage, setStorage } from '@/utils/storage';

// 存储键名
const THEME_MODE_KEY = 'blog_theme_mode';
const FONT_SIZE_KEY = 'blog_font_size';

export type ThemeMode = 'light' | 'dark';
export type FontSize = 'small' | 'medium' | 'large';

// 字体大小映射
const FONT_SIZE_MAP: Record<FontSize, string> = {
  small: '14px',
  medium: '16px',
  large: '18px',
};

export const useThemeStore = defineStore('theme', () => {
  // 状态
  const mode = ref<ThemeMode>(getStorage<ThemeMode>(THEME_MODE_KEY) || 'light');
  const fontSize = ref<FontSize>(getStorage<FontSize>(FONT_SIZE_KEY) || 'medium');

  /**
   * 切换主题模式
   */
  function toggleTheme(): void {
    mode.value = mode.value === 'light' ? 'dark' : 'light';
  }

  /**
   * 设置主题模式
   */
  function setThemeMode(newMode: ThemeMode): void {
    mode.value = newMode;
  }

  /**
   * 设置字体大小
   */
  function setFontSize(size: FontSize): void {
    fontSize.value = size;
  }

  /**
   * 应用主题到 DOM
   */
  function applyTheme(): void {
    // 设置 HTML 根元素的 data-theme 属性
    document.documentElement.setAttribute('data-theme', mode.value);
    
    // 设置字体大小 CSS 变量
    document.documentElement.style.setProperty('--font-size-base', FONT_SIZE_MAP[fontSize.value]);
  }

  // 监听主题变化，自动应用和持久化
  watch(mode, (newMode) => {
    setStorage(THEME_MODE_KEY, newMode);
    applyTheme();
  }, { immediate: true });

  // 监听字体大小变化，自动应用和持久化
  watch(fontSize, (newSize) => {
    setStorage(FONT_SIZE_KEY, newSize);
    applyTheme();
  }, { immediate: true });

  // 初始化时应用主题
  applyTheme();

  return {
    // 状态
    mode,
    fontSize,
    // 方法
    toggleTheme,
    setThemeMode,
    setFontSize,
    applyTheme,
  };
});
