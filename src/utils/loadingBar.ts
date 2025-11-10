// 全局加载进度条工具（自定义实现）

let progressBar: HTMLElement | null = null;
let progressTimer: number | null = null;
let currentProgress = 0;

/**
 * 创建进度条元素
 */
function createProgressBar(): HTMLElement {
  const bar = document.createElement('div');
  bar.id = 'custom-progress-bar';
  bar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0%;
    height: 3px;
    background: var(--primary-color, #1890ff);
    z-index: 10000;
    transition: width 0.2s ease, opacity 0.4s ease;
    box-shadow: 0 0 10px var(--primary-color, #1890ff);
  `;
  document.body.appendChild(bar);
  return bar;
}

/**
 * 获取或创建进度条
 */
function getProgressBar(): HTMLElement {
  if (!progressBar) {
    progressBar = createProgressBar();
  }
  return progressBar;
}

/**
 * 更新进度条宽度
 */
function updateProgress(progress: number): void {
  const bar = getProgressBar();
  bar.style.width = `${progress}%`;
}

/**
 * 自动增加进度
 */
function autoIncrement(): void {
  if (currentProgress < 90) {
    const increment = Math.random() * 10;
    currentProgress = Math.min(currentProgress + increment, 90);
    updateProgress(currentProgress);
    
    progressTimer = window.setTimeout(autoIncrement, 200 + Math.random() * 300);
  }
}

/**
 * 开始加载
 */
export function startLoading(): void {
  currentProgress = 0;
  const bar = getProgressBar();
  bar.style.opacity = '1';
  bar.style.width = '0%';
  
  // 快速到达 30%
  setTimeout(() => {
    currentProgress = 30;
    updateProgress(currentProgress);
    autoIncrement();
  }, 50);
}

/**
 * 停止加载
 */
export function stopLoading(): void {
  if (progressTimer) {
    clearTimeout(progressTimer);
    progressTimer = null;
  }
  
  currentProgress = 100;
  updateProgress(currentProgress);
  
  // 完成后淡出
  setTimeout(() => {
    const bar = getProgressBar();
    bar.style.opacity = '0';
    
    // 重置
    setTimeout(() => {
      bar.style.width = '0%';
      currentProgress = 0;
    }, 400);
  }, 200);
}

/**
 * 增加进度
 */
export function incrementLoading(amount: number = 10): void {
  currentProgress = Math.min(currentProgress + amount, 90);
  updateProgress(currentProgress);
}

/**
 * 设置进度
 */
export function setLoadingProgress(progress: number): void {
  currentProgress = Math.min(Math.max(progress, 0), 100);
  updateProgress(currentProgress);
}

/**
 * 包装异步函数，自动显示加载进度
 */
export async function withLoadingBar<T>(fn: () => Promise<T>): Promise<T> {
  try {
    startLoading();
    return await fn();
  } finally {
    stopLoading();
  }
}

export default {
  start: startLoading,
  stop: stopLoading,
  inc: incrementLoading,
  set: setLoadingProgress,
  withLoading: withLoadingBar,
};
