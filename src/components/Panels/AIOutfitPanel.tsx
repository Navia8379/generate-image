import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { AIOutfitRequest } from '../../types';
import Card from '../Common/Card';
import ImageUpload from '../Common/ImageUpload';
import Gallery from '../Gallery/Gallery';

const AIOutfitPanel: React.FC = () => {
  const { 
    state, 
    setPersonImage, 
    addReferenceImage, 
    setPrompt,
    setGenerating,
    addGeneratedImages,
    clearAll 
  } = useApp();
  
  const { showError, showSuccess } = useToast();
  const [showGallery, setShowGallery] = useState(false);

  const handleReferenceImagesUpdate = (images: any[]) => {
    // 清除现有的参考图片，然后添加新的
    state.referenceImages.forEach(img => URL.revokeObjectURL(img.preview));
    images.forEach(img => addReferenceImage(img));
  };

  const handleTestWebhook = async () => {
    try {
      console.log('🧪 开始测试webhook连接...');
      const { sendTestWebhook } = await import('../../services/api');
      await sendTestWebhook();
      showSuccess('测试完成', '请检查n8n是否收到测试数据');
    } catch (error) {
      console.error('测试失败:', error);
      showError('测试失败', error instanceof Error ? error.message : '连接错误');
    }
  };

  const handleGenerate = async () => {
    if (!state.personImage) {
      showError('请先上传人物图片');
      return;
    }

    try {
      setGenerating(true);

      // 准备API请求数据
      const request: AIOutfitRequest = {
        mode: 'outfit',
        personImage: state.personImage.base64 || '',
        prompt: state.prompt,
        referenceImages: state.referenceImages.map(img => img.base64 || ''),
        count: 1,
      };

      console.log('🎯 准备发送AI换装请求...');

      // 调用API
      const { generateOutfitImages } = await import('../../services/api');
      const generatedImages = await generateOutfitImages(request);
      
      // 更新状态
      addGeneratedImages(generatedImages);
      showSuccess('生成成功！', `已生成 ${generatedImages.length} 张图片`);
      
    } catch (error) {
      console.error('生成失败:', error);
      showError('生成失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 人物图片上传 */}
      <Card title="人物图片">
        <ImageUpload
          onImageUpload={setPersonImage}
          currentImage={state.personImage}
          onImageRemove={() => setPersonImage(null)}
          placeholder="上传需要换装的人物图片"
        />
      </Card>

      {/* 提示词输入 */}
      <Card title="描述需求">
        <div className="relative">
          <textarea
            value={state.prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="描述您想要的换装效果，例如：换上红色连衣裙，在海边背景..."
            className="w-full h-24 bg-black bg-opacity-30 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 resize-none focus:border-primary-purple focus:outline-none"
            maxLength={500}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            {state.prompt.length}/500
          </div>
        </div>
      </Card>

      {/* 服装/背景参考图片 */}
      <Card 
        title="参考图片" 
        headerAction={
          <button
            onClick={() => setShowGallery(true)}
            className="px-4 py-2 bg-gradient-purple text-white rounded-lg text-sm hover:bg-gradient-purple-hover transition-all"
          >
            图库
          </button>
        }
      >
        <ImageUpload
          multiple
          maxFiles={5}
          currentImages={state.referenceImages}
          onImagesUpload={handleReferenceImagesUpdate}
          placeholder="上传服装或背景参考图片"
        />
        <p className="text-gray-400 text-sm mt-2">
          最多可上传5张参考图片，用于AI理解您想要的效果
        </p>
      </Card>

      {/* 操作按钮 */}
      <div className="space-y-4">
        {/* 测试按钮 */}
        <button
          onClick={handleTestWebhook}
          className="w-full py-3 border-2 border-blue-500 text-blue-400 rounded-xl hover:bg-blue-500 hover:text-white transition-all font-medium"
        >
          🧪 测试Webhook连接
        </button>
        
        {/* 主要操作按钮 */}
        <div className="flex gap-4">
          <button
            onClick={handleGenerate}
            disabled={state.isGenerating || !state.personImage}
            className={`
              flex-1 py-4 rounded-xl font-semibold text-lg transition-all
              ${state.isGenerating || !state.personImage
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-purple hover:bg-gradient-purple-hover text-white shadow-lg hover:shadow-xl transform hover:scale-105'
              }
            `}
          >
            {state.isGenerating ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                生成中...
              </div>
            ) : (
              '开始生成'
            )}
          </button>
          
          <button
            onClick={clearAll}
            className="px-6 py-4 border border-gray-600 text-gray-300 rounded-xl hover:border-gray-400 hover:text-white transition-all"
          >
            清空
          </button>
        </div>
      </div>

      {/* 图库弹窗 */}
      {showGallery && (
        <Gallery
          onClose={() => setShowGallery(false)}
          onSelect={(images) => {
            handleReferenceImagesUpdate(images);
            setShowGallery(false);
          }}
          mode="reference"
        />
      )}
    </div>
  );
};

export default AIOutfitPanel;
