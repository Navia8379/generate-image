import { AIOutfitRequest, StyleTransferRequest, GeneratedImage } from '../types';

const WEBHOOK_URL = 'https://webn8n.ban-butterfly.top/webhook/d21de97c-cc6c-4df7-9ad7-4584a6f2cc69';
const RESULT_CHECK_URL = 'https://webn8n.ban-butterfly.top/webhook/result-check-webhook/result-check'; // 结果查询接口

// 提交生成任务到n8n
async function submitGenerationTask(data: any): Promise<{ taskId: string; success: boolean; error?: any }> {
  try {
    console.log('🚀 准备发送生成任务到webhook:', WEBHOOK_URL);
    console.log('📤 发送的数据:', data);
    
    // 添加任务ID和时间戳
    const taskData = {
      ...data,
      taskId: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };
    
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    });

    console.log('📡 任务提交响应状态:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ 任务提交失败:', errorText);
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    console.log('✅ 任务提交成功:', result);
    
    // 检查n8n是否返回了taskId，如果有就使用n8n的，否则使用我们生成的
    const finalTaskId = result.taskId || taskData.taskId;
    console.log('🎯 最终使用的taskId:', finalTaskId);
    console.log('📋 n8n返回的taskId:', result.taskId);
    console.log('📋 前端生成的taskId:', taskData.taskId);
    
    return {
      success: true,
      taskId: finalTaskId,
    };
  } catch (error) {
    console.error('❌ 任务提交失败:', error);
    return {
      success: false,
      taskId: '',
      error: {
        message: error instanceof Error ? error.message : '未知错误',
        code: 'SUBMISSION_ERROR',
      },
    };
  }
}

// 轮询检查生成结果
async function pollForResults(taskId: string, onProgress?: (status: string) => void): Promise<GeneratedImage[]> {
  const maxAttempts = 60; // 最多轮询60次（10分钟）
  const pollInterval = 10000; // 每10秒轮询一次
  
  // 定义多种可能的查询URL格式
  const possibleUrls = [
    `${RESULT_CHECK_URL}/${taskId}`, // 主要格式：/webhook-test/result-check-webhook/result-check/{taskId}
    `https://webn8n.ban-butterfly.top/webhook/result-check-webhook/result-check/${taskId}`, // 生产环境格式
    `https://webn8n.ban-butterfly.top/webhook/result-check/${taskId}`, // 备用格式1
    `https://webn8n.ban-butterfly.top/webhook-test/result-check/${taskId}`, // 备用格式2
  ];
  
  console.log(`🎯 开始轮询任务结果，任务ID: ${taskId}`);
  console.log(`📍 将尝试以下查询URL:`, possibleUrls);
  console.log(`⏰ 轮询配置: 最大次数=${maxAttempts}, 间隔=${pollInterval/1000}秒`);
  
  // 添加调试标记，确保轮询函数被调用
  console.log(`🔥 pollForResults函数已启动 - ${new Date().toISOString()}`);
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let response = null;
    
    // 尝试不同的URL格式，直到找到有效的
    console.log(`\n🔄 === 第${attempt}/${maxAttempts}次轮询 ===`);
    console.log(`📅 时间: ${new Date().toISOString()}`);
    console.log(`🎯 任务ID: ${taskId}`);
    
    for (const url of possibleUrls) {
      try {
        console.log(`🌐 尝试URL: ${url}`);
        
        response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          console.log(`✅ URL有效: ${url}`);
          break; // 找到有效URL，跳出循环
        } else if (response.status === 404) {
          console.log(`❌ URL不存在: ${url}，尝试下一个...`);
          continue; // 尝试下一个URL
        } else {
          console.log(`⚠️ URL响应错误 ${response.status}: ${url}`);
          break; // 其他错误，跳出URL循环
        }
      } catch (error) {
        console.log(`❌ URL请求失败: ${url}，错误:`, error);
        continue; // 尝试下一个URL
      }
    }
    
    // 如果所有URL都失败了
    if (!response || !response.ok) {
      if (attempt === 1) {
        console.error('❌ 所有查询URL都无法访问，可能的问题：');
        console.error('1. 查询工作流未激活');
        console.error('2. URL配置不正确');
        console.error('3. 网络连接问题');
      }
    }

    // 如果找到有效响应，处理结果
    if (response && response.ok) {
      try {
        console.log(`📡 查询响应状态: ${response.status} ${response.statusText}`);
        const result = await response.json();
        console.log('📋 轮询结果完整数据:', JSON.stringify(result, null, 2));
        
        if (result.status === 'completed') {
          console.log('🎉 图片生成完成!');
          console.log('🖼️ 原始图片数据:', {
            images: result.images,
            imageUrl: result.imageUrl,
            mode: result.mode,
            prompt: result.prompt
          });
          
          // 支持多种响应格式：images数组、单个imageUrl或其他可能的字段
          let imageUrls = [];
          
          if (result.images && Array.isArray(result.images) && result.images.length > 0) {
            // 过滤掉空值
            imageUrls = result.images.filter((url: string) => url && url.trim() !== '');
            console.log('📊 使用images数组:', imageUrls);
          } else if (result.imageUrl) {
            imageUrls = [result.imageUrl];
            console.log('📊 使用单个imageUrl:', imageUrls);
          } else if (result.imageUrls && Array.isArray(result.imageUrls)) {
            imageUrls = result.imageUrls;
            console.log('📊 使用imageUrls数组:', imageUrls);
          } else if (result.image) {
            imageUrls = [result.image];
            console.log('📊 使用单个image字段:', imageUrls);
          } else {
            // 检查所有可能包含图片URL的字段
            console.log('🔍 检查所有可能的图片字段...');
            const possibleImageFields = ['images', 'imageUrl', 'imageUrls', 'image', 'url', 'urls', 'result', 'output'];
            for (const field of possibleImageFields) {
              if (result[field]) {
                console.log(`🔍 发现字段 ${field}:`, result[field]);
                if (Array.isArray(result[field])) {
                  imageUrls = result[field];
                  break;
                } else if (typeof result[field] === 'string') {
                  imageUrls = [result[field]];
                  break;
                }
              }
            }
            
            if (imageUrls.length === 0) {
              console.log('⚠️ 未找到图片URL，但任务状态为completed');
              console.log('📄 完整响应数据:', result);
            }
          }
          
          // 处理工作流3返回的URL，这些URL指向base64格式的JSON数据
          // 需要先获取JSON数据，然后提取其中的dataUri字段
          const processedUrls = await Promise.all(imageUrls.map(async (url: string) => {
            console.log(`🔍 获取工作流3数据: ${url}`);
            try {
              const response = await fetch(url);
              if (response.ok) {
                const imageData = await response.json();
                console.log('📄 工作流3返回的数据:', imageData);
                
                // 检查是否有dataUri字段（完整的data:image格式）
                if (imageData.dataUri) {
                  console.log('✅ 使用dataUri:', imageData.dataUri.substring(0, 50) + '...');
                  return imageData.dataUri;
                } 
                // 如果只有base64字段，需要拼接mimeType
                else if (imageData.base64 && imageData.mimeType) {
                  const dataUri = `data:${imageData.mimeType};base64,${imageData.base64}`;
                  console.log('✅ 拼接dataUri:', dataUri.substring(0, 50) + '...');
                  return dataUri;
                }
                // 如果响应格式不符合预期，返回原URL
                else {
                  console.warn('⚠️ 工作流3数据格式异常，使用原URL');
                  return url;
                }
              } else {
                console.error(`❌ 工作流3响应错误: ${response.status}`);
                return url; // 失败时返回原URL
              }
            } catch (error) {
              console.error('❌ 获取工作流3数据失败:', error);
              return url; // 错误时返回原URL
            }
          }));
          
          // 如果没有找到图片URL，创建一个占位符对象显示状态
          if (processedUrls.length === 0) {
            console.log('⚠️ 任务完成但没有图片URL，创建状态信息对象');
            const statusImage: GeneratedImage = {
              id: `${taskId}_status`,
              url: '', // 空URL，前端可以显示占位符
              timestamp: Date.now(),
              mode: result.mode || 'outfit',
              prompt: result.prompt || '',
            };
            
            return [statusImage];
          }
          
          const generatedImages = processedUrls.map((imageUrl: string, index: number) => ({
            id: `${taskId}_${index}`,
            url: imageUrl,
            timestamp: Date.now(),
            mode: result.mode || 'outfit',
            prompt: result.prompt || '',
          }));
          
          console.log('✅ 最终生成的图片对象:', generatedImages);
          return generatedImages;
        } else if (result.status === 'failed') {
          throw new Error(result.error || '生成失败');
        } else {
          // 仍在处理中
          const status = result.status || 'processing';
          console.log(`⏳ 任务状态: ${status}`);
          if (onProgress) {
            onProgress(status);
          }
        }
      } catch (error) {
        console.error(`❌ 处理响应时出错:`, error);
      }
    } else {
      // 所有URL都失败，等待后重试
      console.log(`❌ 本轮查询失败，${attempt < maxAttempts ? '等待重试' : '达到最大次数'}`);
    }
    
    // 等待下次轮询
    if (attempt < maxAttempts) {
      console.log(`⏰ 等待${pollInterval/1000}秒后进行下次轮询...`);
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
  }
  
  console.error(`❌ 达到最大轮询次数(${maxAttempts})，未能获取到结果`);
  console.error(`⏰ 总轮询时长：${(maxAttempts * pollInterval)/1000/60}分钟`);
  throw new Error('查询超时，请检查任务状态或重试');
}

// AI换装API调用 - 异步处理版本
export async function generateOutfitImages(
  request: AIOutfitRequest, 
  onProgress?: (status: string) => void
): Promise<GeneratedImage[]> {
  try {
    console.log('🎯 开始AI换装生成流程...');
    
    // 第一步：提交生成任务
    const submission = await submitGenerationTask(request);
    
    if (!submission.success) {
      throw new Error(submission.error?.message || '任务提交失败');
    }
    
    console.log('✅ 任务已提交，ID:', submission.taskId);
    if (onProgress) {
      onProgress('任务已提交，正在队列中等待...');
    }
    
    // 第二步：轮询获取结果
    const images = await pollForResults(submission.taskId, onProgress);
    
    console.log('🎉 换装生成完成，共', images.length, '张图片');
    return images;
    
  } catch (error) {
    console.error('❌ AI换装生成失败:', error);
    throw error;
  }
}

// 风格转绘API调用 - 异步处理版本
export async function generateStyleTransferImages(
  request: StyleTransferRequest,
  onProgress?: (status: string) => void
): Promise<GeneratedImage[]> {
  try {
    console.log('🎨 开始风格转绘生成流程...');
    
    // 第一步：提交生成任务
    const submission = await submitGenerationTask(request);
    
    if (!submission.success) {
      throw new Error(submission.error?.message || '任务提交失败');
    }
    
    console.log('✅ 任务已提交，ID:', submission.taskId);
    if (onProgress) {
      onProgress('任务已提交，正在队列中等待...');
    }
    
    // 第二步：轮询获取结果
    const images = await pollForResults(submission.taskId, onProgress);
    
    console.log('🎉 风格转绘完成，共', images.length, '张图片');
    return images;
    
  } catch (error) {
    console.error('❌ 风格转绘生成失败:', error);
    throw error;
  }
}

// 图片转base64辅助函数
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // 移除data:image/type;base64,前缀
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}

// 压缩图片辅助函数
export function compressImage(file: File, maxWidth: number = 1024, quality: number = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // 计算压缩尺寸
      let { width, height } = img;
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      // 绘制压缩后的图片
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        
        // 转换为base64
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = compressedDataUrl.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('无法获取canvas context'));
      }
    };

    img.onerror = () => reject(new Error('图片加载失败'));
    img.src = URL.createObjectURL(file);
  });
}

// 测试连接
export async function testConnection(): Promise<boolean> {
  try {
    console.log('🔍 正在测试webhook连接...');
    const testData = { 
      test: true, 
      timestamp: new Date().toISOString(),
      message: '这是一个测试请求'
    };
    
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });
    
    console.log('🔗 测试响应状态:', response.status);
    
    if (response.ok) {
      const result = await response.text();
      console.log('✅ 测试成功，响应:', result);
    } else {
      console.error('❌ 测试失败，状态码:', response.status);
    }
    
    return response.ok;
  } catch (error) {
    console.error('❌ 连接测试失败:', error);
    return false;
  }
}

// 新增：直接测试webhook的函数
export async function sendTestWebhook(): Promise<void> {
  console.log('🧪 发送测试数据到webhook...');
  await testConnection();
}

// 新增：测试轮询接口的函数
export async function testPolling(taskId?: string): Promise<void> {
  const testTaskId = taskId || 'test_task_123';
  console.log('🔍 测试轮询接口...');
  console.log(`🎯 测试任务ID: ${testTaskId}`);
  console.log(`📍 查询URL: ${RESULT_CHECK_URL}/${testTaskId}`);
  
  try {
    const response = await fetch(`${RESULT_CHECK_URL}/${testTaskId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`📡 响应状态: ${response.status} ${response.statusText}`);
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ 轮询测试成功，响应:', JSON.stringify(result, null, 2));
    } else {
      const errorText = await response.text();
      console.error('❌ 轮询测试失败，响应:', errorText);
    }
  } catch (error) {
    console.error('❌ 轮询测试出错:', error);
  }
}

// 临时函数：模拟异步生成（用于测试轮询机制）
export async function generateOutfitImagesSimple(request: AIOutfitRequest): Promise<GeneratedImage[]> {
  try {
    console.log('🎯 开始AI换装生成（简化版本）...');
    
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ 收到响应:', result);
    
    // 如果n8n直接返回图片URL，使用这个简化版本
    const images: GeneratedImage[] = [];
    
    if (result.images && Array.isArray(result.images)) {
      result.images.forEach((imageUrl: string, index: number) => {
        images.push({
          id: Date.now().toString() + index,
          url: imageUrl,
          timestamp: Date.now(),
          mode: 'outfit',
          prompt: request.prompt,
        });
      });
    } else if (result.image) {
      // 单张图片的情况
      images.push({
        id: Date.now().toString(),
        url: result.image,
        timestamp: Date.now(),
        mode: 'outfit',
        prompt: request.prompt,
      });
    }

    return images;
  } catch (error) {
    console.error('❌ 生成失败:', error);
    throw error;
  }
}

