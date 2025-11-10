// 响应式工具 Composable
import { ref, onMounted, onUnmounted } from 'vue';

/**
 * 屏幕断点定义
 */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof breakpoints;

/**
 * 响应式工具 Composable
 * 提供屏幕尺寸检测和响应式状态
 */
export function useResponsive() {
  // 当前窗口宽度
  const windowWidth = ref(0);

  // 是否为移动设备
  const isMobile = ref(false);

  // 是否为平板设备
  const isTablet = ref(false);

  // 是否为桌面设备
  const isDesktop = ref(false);

  /**
   * 更新响应式状态
   */
  const updateResponsiveState = () => {
    windowWidth.value = window.innerWidth;
    isMobile.value = windowWidth.value < breakpoints.md;
    isTablet.value = windowWidth.value >= breakpoints.md && windowWidth.value < breakpoints.lg;
    isDesktop.value = windowWidth.value >= breakpoints.lg;
  };

  /**
   * 检查是否大于等于指定断点
   * @param breakpoint - 断点名称
   */
  const isGreaterOrEqual = (breakpoint: Breakpoint): boolean => {
    return windowWidth.value >= breakpoints[breakpoint];
  };

  /**
   * 检查是否小于指定断点
   * @param breakpoint - 断点名称
   */
  const isLessThan = (breakpoint: Breakpoint): boolean => {
    return windowWidth.value < breakpoints[breakpoint];
  };

  /**
   * 检查是否在指定断点范围内
   * @param min - 最小断点
   * @param max - 最大断点
   */
  const isBetween = (min: Breakpoint, max: Breakpoint): boolean => {
    return windowWidth.value >= breakpoints[min] && windowWidth.value < breakpoints[max];
  };

  // 监听窗口大小变化
  let resizeObserver: (() => void) | null = null;

  onMounted(() => {
    updateResponsiveState();

    // 使用防抖优化性能
    let timeoutId: number;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(updateResponsiveState, 150);
    };

    window.addEventListener('resize', handleResize);
    resizeObserver = () => {
      window.removeEventListener('resize', handleResize);
    };
  });

  onUnmounted(() => {
    if (resizeObserver) {
      resizeObserver();
    }
  });

  return {
    windowWidth,
    isMobile,
    isTablet,
    isDesktop,
    isGreaterOrEqual,
    isLessThan,
    isBetween,
    breakpoints,
  };
}
