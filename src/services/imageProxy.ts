// 图片代理服务 - 解决Google Drive CORS问题
import { GeneratedImage } from '../types';

// 图片代理配置
const PROXY_CONFIG = {
  // 可以配置多个代理服务
  proxies: [
    'https://cors-anywhere.herokuapp.com/',
    'https://api.allorigins.win/raw?url=',
    'https://cors.bridged.cc/',
  ],
  fallbackToBase64: true,
  cacheEnabled: true,
};

// 图片缓存
const imageCache = new Map<string, string>();

/**
 * 通过代理获取图片并转换为可显示的URL
 */
export async function getDisplayableImageUrl(originalUrl: string): Promise<string> {
  console.log('🔄 开始处理图片URL:', originalUrl);
  
  // 检查缓存
  if (imageCache.has(originalUrl)) {
    console.log('📋 使用缓存的图片:', originalUrl);
    return imageCache.get(originalUrl)!;
  }

  // 如果不是Google Drive链接，直接返回
  if (!originalUrl.includes('drive.google.com')) {
    return originalUrl;
  }

  try {
    // 方案1: 尝试通过CORS代理
    const proxyUrl = await tryProxyMethods(originalUrl);
    if (proxyUrl) {
      imageCache.set(originalUrl, proxyUrl);
      return proxyUrl;
    }

    // 方案2: 转换为Base64
    if (PROXY_CONFIG.fallbackToBase64) {
      const base64Url = await convertToBase64(originalUrl);
      if (base64Url) {
        imageCache.set(originalUrl, base64Url);
        return base64Url;
      }
    }

    // 方案3: 返回原始URL（作为最后的fallback）
    return originalUrl;

  } catch (error) {
    console.error('❌ 图片URL处理失败:', error);
    return originalUrl;
  }
}

/**
 * 尝试不同的代理方法
 */
async function tryProxyMethods(originalUrl: string): Promise<string | null> {
  // 方法1: 尝试通过公共CORS代理
  for (const proxy of PROXY_CONFIG.proxies) {
    try {
      const proxyUrl = proxy + encodeURIComponent(originalUrl);
      console.log('🌐 尝试代理:', proxy);
      
      // 测试代理是否可用
      const testResponse = await fetch(proxyUrl, { 
        method: 'HEAD',
        mode: 'cors'
      });
      
      if (testResponse.ok) {
        console.log('✅ 代理可用:', proxy);
        return proxyUrl;
      }
    } catch (error) {
      console.log('❌ 代理失败:', proxy, error);
      continue;
    }
  }

  // 方法2: 尝试直接修改Google Drive URL格式
  return tryAlternativeGoogleDriveFormats(originalUrl);
}

/**
 * 尝试不同的Google Drive URL格式
 */
function tryAlternativeGoogleDriveFormats(originalUrl: string): string | null {
  const fileId = originalUrl.match(/id=([a-zA-Z0-9-_]+)/)?.[1];
  if (!fileId) return null;

  // 尝试缩略图格式（通常CORS限制较少）
  const thumbnailUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`;
  console.log('🔄 尝试缩略图格式:', thumbnailUrl);
  
  return thumbnailUrl;
}

/**
 * 将图片转换为Base64格式
 */
async function convertToBase64(imageUrl: string): Promise<string | null> {
  try {
    console.log('🔄 开始转换为Base64:', imageUrl);
    
    // 通过后端代理获取图片数据
    const response = await fetch('/api/proxy-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ imageUrl }),
    });

    if (response.ok) {
      const blob = await response.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }
  } catch (error) {
    console.error('❌ Base64转换失败:', error);
  }
  
  return null;
}

/**
 * 预处理生成的图片数组
 */
export async function processGeneratedImages(images: GeneratedImage[]): Promise<GeneratedImage[]> {
  console.log('🔄 批量处理生成的图片:', images.length);
  
  const processedImages = await Promise.all(
    images.map(async (image) => {
      try {
        const displayableUrl = await getDisplayableImageUrl(image.url);
        return {
          ...image,
          url: displayableUrl,
          originalUrl: image.url, // 保留原始URL
        };
      } catch (error) {
        console.error('❌ 处理图片失败:', image.url, error);
        return image; // 返回原始图片对象
      }
    })
  );

  console.log('✅ 图片处理完成');
  return processedImages;
}

/**
 * 清除图片缓存
 */
export function clearImageCache(): void {
  imageCache.clear();
  console.log('🗑️ 图片缓存已清除');
}

/**
 * 获取缓存状态
 */
export function getCacheInfo(): { size: number; keys: string[] } {
  return {
    size: imageCache.size,
    keys: Array.from(imageCache.keys()),
  };
}
