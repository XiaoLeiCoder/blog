// 文件上传相关 API
import { upload } from '@/utils/request';
import type { ApiResponse } from '@/types';

// 上传响应
export interface UploadResponse {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

// 上传图片
export function uploadImage(
  file: File,
  onProgress?: (progressEvent: any) => void
): Promise<ApiResponse<UploadResponse>> {
  return upload('/upload/image', file, onProgress);
}

// 上传文件
export function uploadFile(
  file: File,
  onProgress?: (progressEvent: any) => void
): Promise<ApiResponse<UploadResponse>> {
  return upload('/upload/file', file, onProgress);
}
