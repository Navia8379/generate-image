// API 请求类型定义
export interface AIOutfitRequest {
  mode: 'outfit' | 'background';
  personImage: string; // base64
  prompt?: string;
  referenceImages: string[]; // base64 array
  count: number; // 默认1
}

export interface StyleTransferRequest {
  mode: 'style_transfer';
  originalImage: string; // base64
  stylePrompt?: string;
  selectedStyles: string[]; // 风格名称数组
  count: number; // 默认1
}

// 应用状态类型
export type AppMode = 'outfit' | 'style_transfer';

export interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  base64?: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  timestamp: number;
  mode: AppMode;
  prompt?: string;
}

// 风格预设类型
export interface StylePreset {
  id: string;
  name: string;
  preview?: string;
  selected?: boolean;
}

// 图库类型
export interface GalleryImage {
  id: string;
  url: string;
  category: 'clothing' | 'background' | 'accessory';
  tags: string[];
}

export interface GalleryCategory {
  id: string;
  name: string;
  images: GalleryImage[];
}

// 应用状态管理
export interface AppState {
  mode: AppMode;
  isGenerating: boolean;
  personImage: UploadedImage | null;
  referenceImages: UploadedImage[];
  originalImage: UploadedImage | null;
  prompt: string;
  stylePrompt: string;
  selectedStyles: string[];
  generatedImages: GeneratedImage[];
  currentImageIndex: number;
}

// 错误类型
export interface ApiError {
  message: string;
  code?: string;
}

// API 响应类型
export interface ApiResponse {
  success: boolean;
  data?: {
    images: string[]; // base64 或 URL
  };
  error?: ApiError;
}

