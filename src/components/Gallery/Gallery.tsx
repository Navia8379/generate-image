import React, { useState } from 'react';
import { UploadedImage } from '../../types';

interface GalleryProps {
  onClose: () => void;
  onSelect: (images: UploadedImage[]) => void;
  mode: 'reference' | 'style';
}

// 模拟图库数据
const mockGalleryData = {
  clothing: [
    { id: '1', url: '/api/placeholder/200/200', name: '红色连衣裙' },
    { id: '2', url: '/api/placeholder/200/200', name: '蓝色牛仔裤' },
    { id: '3', url: '/api/placeholder/200/200', name: '白色衬衫' },
    { id: '4', url: '/api/placeholder/200/200', name: '黑色西装' },
    { id: '5', url: '/api/placeholder/200/200', name: '运动套装' },
    { id: '6', url: '/api/placeholder/200/200', name: '晚礼服' },
  ],
  background: [
    { id: '7', url: '/api/placeholder/200/200', name: '海边风景' },
    { id: '8', url: '/api/placeholder/200/200', name: '城市夜景' },
    { id: '9', url: '/api/placeholder/200/200', name: '森林小径' },
    { id: '10', url: '/api/placeholder/200/200', name: '咖啡厅' },
    { id: '11', url: '/api/placeholder/200/200', name: '办公室' },
    { id: '12', url: '/api/placeholder/200/200', name: '花园' },
  ],
  accessory: [
    { id: '13', url: '/api/placeholder/200/200', name: '太阳镜' },
    { id: '14', url: '/api/placeholder/200/200', name: '帽子' },
    { id: '15', url: '/api/placeholder/200/200', name: '手表' },
    { id: '16', url: '/api/placeholder/200/200', name: '项链' },
    { id: '17', url: '/api/placeholder/200/200', name: '手提包' },
    { id: '18', url: '/api/placeholder/200/200', name: '鞋子' },
  ],
};

const Gallery: React.FC<GalleryProps> = ({ onClose, onSelect, mode }) => {
  const [activeCategory, setActiveCategory] = useState<'clothing' | 'background' | 'accessory'>('clothing');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const categories = [
    { id: 'clothing', name: '服装', icon: '👔' },
    { id: 'background', name: '背景', icon: '🌆' },
    { id: 'accessory', name: '配饰', icon: '👑' },
  ] as const;

  const currentImages = mockGalleryData[activeCategory].filter(img =>
    img.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleImageClick = (imageId: string) => {
    setSelectedImages(prev => {
      if (prev.includes(imageId)) {
        return prev.filter(id => id !== imageId);
      } else {
        // 限制最多选择5张
        if (prev.length >= 5) return prev;
        return [...prev, imageId];
      }
    });
  };

  const handleConfirm = async () => {
    if (selectedImages.length === 0) {
      alert('请至少选择一张图片');
      return;
    }

    // 模拟转换为 UploadedImage 格式
    const uploadedImages: UploadedImage[] = [];
    
    for (const imageId of selectedImages) {
      const image = Object.values(mockGalleryData).flat().find(img => img.id === imageId);
      if (image) {
        try {
          // 模拟从URL获取图片数据
          const response = await fetch(image.url);
          const blob = await response.blob();
          const file = new File([blob], image.name, { type: 'image/jpeg' });
          
          const uploadedImage: UploadedImage = {
            id: imageId,
            file,
            preview: image.url,
            base64: image.url, // 实际应用中这里应该是真实的base64
          };
          
          uploadedImages.push(uploadedImage);
        } catch (error) {
          console.error('Error processing image:', error);
        }
      }
    }

    onSelect(uploadedImages);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-primary-dark rounded-xl max-w-4xl w-full h-full sm:max-h-[90vh] overflow-hidden flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">图片库</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 搜索栏 */}
        <div className="p-6 pb-0">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索图片..."
              className="w-full bg-black bg-opacity-30 border border-gray-600 rounded-lg px-4 py-2 pl-10 text-white placeholder-gray-400 focus:border-primary-purple focus:outline-none"
            />
            <svg className="absolute left-3 top-3 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* 分类标签 */}
        <div className="px-6 py-4">
          <div className="flex space-x-2 sm:space-x-4 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`
                  flex items-center space-x-2 px-4 py-2 rounded-lg transition-all
                  ${activeCategory === category.id
                    ? 'bg-gradient-purple text-white'
                    : 'bg-gray-700 text-gray-300 hover:text-white'
                  }
                `}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 图片网格 */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {currentImages.map((image) => {
              const isSelected = selectedImages.includes(image.id);
              
              return (
                <div
                  key={image.id}
                  onClick={() => handleImageClick(image.id)}
                  className={`
                    relative cursor-pointer rounded-lg overflow-hidden transition-all transform hover:scale-105
                    ${isSelected ? 'ring-2 ring-primary-purple' : ''}
                  `}
                >
                  <div className="aspect-square bg-gray-700 flex items-center justify-center">
                    {/* 占位符图标 */}
                    <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  
                  {/* 图片名称 */}
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white text-xs p-2">
                    {image.name}
                  </div>

                  {/* 选中状态 */}
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-primary-purple rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {currentImages.length === 0 && (
            <div className="text-center text-gray-400 py-12">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.467.901-6.067 2.37" />
              </svg>
              <p>没有找到相关图片</p>
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="flex items-center justify-between p-6 border-t border-gray-700">
          <div className="text-sm text-gray-400">
            已选择 {selectedImages.length}/5 张图片
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:border-gray-400 hover:text-white transition-all"
            >
              取消
            </button>
            
            <button
              onClick={handleConfirm}
              disabled={selectedImages.length === 0}
              className={`
                px-6 py-2 rounded-lg transition-all
                ${selectedImages.length === 0
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-purple text-white hover:bg-gradient-purple-hover'
                }
              `}
            >
              确认选择
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Gallery;
