import React from 'react';
import { useApp } from '../../context/AppContext';
import Card from '../Common/Card';

const ResultPanel: React.FC = () => {
  const { state, setCurrentImageIndex } = useApp();
  
  const currentImage = state.generatedImages[state.currentImageIndex];

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `ai-generated-${Date.now()}-${index}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (imageUrl: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI生成的图片',
          text: '查看我用AI生成的图片',
          url: imageUrl,
        });
      } catch (error) {
        console.error('分享失败:', error);
      }
    } else {
      // 复制链接到剪贴板
      try {
        await navigator.clipboard.writeText(imageUrl);
        alert('链接已复制到剪贴板');
      } catch (error) {
        console.error('复制失败:', error);
      }
    }
  };

  // 如果正在生成
  if (state.isGenerating) {
    return (
      <Card title="生成中..." className="h-full">
        <div className="flex flex-col items-center justify-center h-96">
          <div className="relative">
            {/* 外圈旋转 */}
            <div className="w-20 h-20 border-4 border-primary-purple border-opacity-20 rounded-full animate-spin">
              <div className="w-4 h-4 bg-gradient-purple rounded-full absolute top-0 left-1/2 transform -translate-x-1/2"></div>
            </div>
            
            {/* 内圈反向旋转 */}
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-primary-pink rounded-full animate-spin" style={{ animationDirection: 'reverse' }}></div>
          </div>
          
          <div className="mt-6 text-center">
            <h3 className="text-lg font-semibold text-white mb-2">AI正在创作中...</h3>
            <p className="text-gray-400">这可能需要几分钟时间，请耐心等待</p>
          </div>
          
          {/* 生成进度模拟 */}
          <div className="mt-6 w-64">
            <div className="bg-gray-700 rounded-full h-2">
              <div className="bg-gradient-purple h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // 如果没有生成结果
  if (state.generatedImages.length === 0) {
    return (
      <Card title="生成结果" className="h-full">
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          
          <h3 className="text-xl font-semibold text-white mb-2">还没有生成结果</h3>
          <p className="text-gray-400 max-w-sm">
            {state.mode === 'outfit' 
              ? '上传人物图片和参考图片，输入描述后点击"开始生成"' 
              : '上传原图，选择风格或输入描述后点击"开始转绘"'
            }
          </p>
          
          <div className="mt-8 flex flex-col space-y-2 text-sm text-gray-500">
            <div className="flex items-center">
              <span className="w-2 h-2 bg-primary-purple rounded-full mr-2"></span>
              支持多种图片格式
            </div>
            <div className="flex items-center">
              <span className="w-2 h-2 bg-primary-purple rounded-full mr-2"></span>
              高质量AI处理
            </div>
            <div className="flex items-center">
              <span className="w-2 h-2 bg-primary-purple rounded-full mr-2"></span>
              一键下载和分享
            </div>
          </div>
        </div>
      </Card>
    );
  }

  // 有生成结果时显示
  return (
    <Card title="生成结果" className="h-full">
      <div className="space-y-4">
        {/* 主图显示 */}
        <div className="relative bg-gray-800 rounded-lg overflow-hidden">
          {currentImage.url ? (
            <img
              src={currentImage.url}
              alt="生成的图片"
              className="w-full h-96 object-contain rounded-lg"
              onLoad={() => {
                console.log('✅ 图片加载成功 - Base64 DataURI:', currentImage.url.substring(0, 50) + '...');
              }}
              onError={() => {
                console.error('❌ 图片加载失败 - Base64 DataURI:', currentImage.url.substring(0, 50) + '...');
                console.error('⚠️  请检查工作流3返回的base64数据格式');
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-96">
              <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h3 className="text-white text-lg mb-2">任务已完成</h3>
              <p className="text-gray-400 text-center max-w-sm">
                生成工作流已完成，但没有返回图片URL。
                <br />
                请检查生成工作流是否正确保存了图片链接。
              </p>
              <div className="mt-4 text-sm text-gray-500">
                <p>任务ID: {currentImage.id}</p>
                <p>模式: {currentImage.mode}</p>
                {currentImage.prompt && <p>提示词: {currentImage.prompt}</p>}
              </div>
            </div>
          )}
          
          {/* 操作按钮覆盖层 - 只在有图片URL时显示 */}
          {currentImage.url && (
            <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
            <button
              onClick={() => handleDownload(currentImage.url, state.currentImageIndex)}
              className="bg-primary-purple hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>下载</span>
            </button>
            
            <button
              onClick={() => handleShare(currentImage.url)}
              className="bg-primary-pink hover:bg-pink-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
              </svg>
              <span>分享</span>
            </button>
            </div>
          )}
        </div>

        {/* 多图切换 */}
        {state.generatedImages.length > 1 && (
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {state.generatedImages.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setCurrentImageIndex(index)}
                className={`
                  flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all
                  ${index === state.currentImageIndex 
                    ? 'border-primary-purple' 
                    : 'border-gray-600 hover:border-gray-400'
                  }
                `}
              >
                <img
                  src={image.url}
                  alt={`生成的图片 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* 图片信息 */}
        <div className="bg-black bg-opacity-30 rounded-lg p-4 text-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400">生成时间:</span>
            <span className="text-white">
              {new Date(currentImage.timestamp).toLocaleString()}
            </span>
          </div>
          
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400">模式:</span>
            <span className="text-white">
              {currentImage.mode === 'outfit' ? 'AI换装' : '风格转绘'}
            </span>
          </div>
          
          {currentImage.prompt && (
            <div className="flex items-start justify-between">
              <span className="text-gray-400 flex-shrink-0 mr-2">提示词:</span>
              <span className="text-white text-right">{currentImage.prompt}</span>
            </div>
          )}
        </div>

        {/* 批量操作 */}
        {state.generatedImages.length > 1 && (
          <div className="flex space-x-2">
            <button
              onClick={() => {
                state.generatedImages.forEach((image, index) => {
                  handleDownload(image.url, index);
                });
              }}
              className="flex-1 bg-gradient-purple hover:bg-gradient-purple-hover text-white py-2 px-4 rounded-lg transition-all"
            >
              下载全部
            </button>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ResultPanel;

