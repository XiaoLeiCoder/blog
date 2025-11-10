// 主题切换 Composable
import { computed } from 'vue';
import { useThemeStore, type ThemeMode } from '@/stores/theme';

/**
 * 主题切换 Composable
 * 提供主题切换相关的状态和方法
 */
export function useTheme() {
  const themeStore = useThemeStore();

  // 当前主题模式
  const mode = computed(() => themeStore.mode);

  // 是否为深色模式
  const isDark = computed(() => themeStore.mode === 'dark');

  // 是否为浅色模式
  const isLight = computed(() => themeStore.mode === 'light');

  /**
   * 切换主题模式（浅色 <-> 深色）
   */
  const toggleTheme = () => {
    themeStore.toggleTheme();
  };

  /**
   * 设置指定的主题模式
   * @param newMode - 要设置的主题模式
   */
  const setThemeMode = (newMode: ThemeMode) => {
    themeStore.setThemeMode(newMode);
  };

  return {
    mode,
    isDark,
    isLight,
    toggleTheme,
    setThemeMode,
  };
}
