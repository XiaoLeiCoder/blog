// 字体大小调整 Composable
import { computed } from 'vue';
import { useThemeStore, type FontSize } from '@/stores/theme';

/**
 * 字体大小调整 Composable
 * 提供字体大小调整相关的状态和方法
 */
export function useFontSize() {
  const themeStore = useThemeStore();

  // 当前字体大小
  const fontSize = computed(() => themeStore.fontSize);

  // 是否为小字体
  const isSmall = computed(() => themeStore.fontSize === 'small');

  // 是否为中等字体
  const isMedium = computed(() => themeStore.fontSize === 'medium');

  // 是否为大字体
  const isLarge = computed(() => themeStore.fontSize === 'large');

  /**
   * 设置字体大小
   * @param size - 要设置的字体大小
   */
  const setFontSize = (size: FontSize) => {
    themeStore.setFontSize(size);
  };

  /**
   * 增大字体
   */
  const increaseFontSize = () => {
    const sizes: FontSize[] = ['small', 'medium', 'large'];
    const currentIndex = sizes.indexOf(themeStore.fontSize);
    if (currentIndex < sizes.length - 1) {
      themeStore.setFontSize(sizes[currentIndex + 1]);
    }
  };

  /**
   * 减小字体
   */
  const decreaseFontSize = () => {
    const sizes: FontSize[] = ['small', 'medium', 'large'];
    const currentIndex = sizes.indexOf(themeStore.fontSize);
    if (currentIndex > 0) {
      themeStore.setFontSize(sizes[currentIndex - 1]);
    }
  };

  /**
   * 重置字体大小为中等
   */
  const resetFontSize = () => {
    themeStore.setFontSize('medium');
  };

  return {
    fontSize,
    isSmall,
    isMedium,
    isLarge,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
  };
}
