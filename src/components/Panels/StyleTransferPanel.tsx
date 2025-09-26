import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { StyleTransferRequest } from '../../types';
import Card from '../Common/Card';
import ImageUpload from '../Common/ImageUpload';
import StyleSelector from '../Style/StyleSelector';

const StyleTransferPanel: React.FC = () => {
  const { 
    state, 
    setOriginalImage, 
    setStylePrompt,
    setGenerating,
    addGeneratedImages,
    clearAll 
  } = useApp();
  
  const { showError, showSuccess } = useToast();
  const [progressStatus, setProgressStatus] = useState<string>('');

  const handleGenerate = async () => {
    if (!state.originalImage) {
      showError('请先上传原图');
      return;
    }

    if (state.selectedStyles.length === 0 && !state.stylePrompt.trim()) {
      showError('请选择风格或输入风格描述');
      return;
    }

    try {
      setGenerating(true);
      setProgressStatus('准备提交转绘任务...');

      // 准备API请求数据
      const request: StyleTransferRequest = {
        mode: 'style_transfer',
        originalImage: state.originalImage.base64 || '',
        stylePrompt: state.stylePrompt,
        selectedStyles: state.selectedStyles,
        count: 1,
      };

      // 调用API，传入进度回调
      const { generateStyleTransferImages } = await import('../../services/api');
      const generatedImages = await generateStyleTransferImages(request, (status) => {
        setProgressStatus(status);
      });
      
      // 更新状态
      addGeneratedImages(generatedImages);
      showSuccess('转绘成功！', `已生成 ${generatedImages.length} 张图片`);
      
    } catch (error) {
      console.error('转绘失败:', error);
      showError('转绘失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setGenerating(false);
      setProgressStatus('');
    }
  };

  return (
    <div className="space-y-6">
      {/* 原图上传 */}
      <Card title="原图上传">
        <ImageUpload
          onImageUpload={setOriginalImage}
          currentImage={state.originalImage}
          onImageRemove={() => setOriginalImage(null)}
          placeholder="上传需要转换风格的图片"
        />
      </Card>

      {/* 风格描述输入 */}
      <Card title="风格描述（可选）">
        <div className="relative">
          <textarea
            value={state.stylePrompt}
            onChange={(e) => setStylePrompt(e.target.value)}
            placeholder="描述您想要的艺术风格，例如：油画风格，印象派，梵高的星空风格..."
            className="w-full h-20 bg-black bg-opacity-30 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 resize-none focus:border-primary-purple focus:outline-none"
            maxLength={300}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            {state.stylePrompt.length}/300
          </div>
        </div>
        <p className="text-gray-400 text-sm mt-2">
          可以与下方预设风格组合使用，或单独使用
        </p>
      </Card>

      {/* 风格选择器 */}
      <Card title="预设风格">
        <StyleSelector />
      </Card>

      {/* 操作按钮 */}
      <div className="flex gap-4">
        <button
          onClick={handleGenerate}
          disabled={
            state.isGenerating || 
            !state.originalImage || 
            (state.selectedStyles.length === 0 && !state.stylePrompt.trim())
          }
          className={`
            flex-1 py-4 rounded-xl font-semibold text-lg transition-all
            ${state.isGenerating || 
              !state.originalImage || 
              (state.selectedStyles.length === 0 && !state.stylePrompt.trim())
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-purple hover:bg-gradient-purple-hover text-white shadow-lg hover:shadow-xl transform hover:scale-105'
            }
          `}
        >
          {state.isGenerating ? (
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center mb-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                转绘中...
              </div>
              {progressStatus && (
                <div className="text-sm text-white/80 text-center">
                  {progressStatus}
                </div>
              )}
            </div>
          ) : (
            '开始转绘'
          )}
        </button>
        
        <button
          onClick={clearAll}
          className="px-6 py-4 border border-gray-600 text-gray-300 rounded-xl hover:border-gray-400 hover:text-white transition-all"
        >
          清空
        </button>
      </div>

      {/* 选中的风格显示 */}
      {state.selectedStyles.length > 0 && (
        <Card title="已选风格">
          <div className="flex flex-wrap gap-2">
            {state.selectedStyles.map((style) => (
              <span
                key={style}
                className="px-3 py-1 bg-gradient-purple text-white text-sm rounded-full"
              >
                {style}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default StyleTransferPanel;
