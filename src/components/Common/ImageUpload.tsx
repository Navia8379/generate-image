import React, { useRef, useState } from 'react';
import { UploadedImage } from '../../types';

interface ImageUploadProps {
  onImageUpload: (image: UploadedImage) => void;
  currentImage?: UploadedImage | null;
  onImageRemove?: () => void;
  placeholder?: string;
  accept?: string;
  className?: string;
  multiple?: boolean;
  maxFiles?: number;
  currentImages?: UploadedImage[];
  onImagesUpload?: (images: UploadedImage[]) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageUpload,
  currentImage,
  onImageRemove,
  placeholder = "点击或拖拽上传图片",
  accept = "image/*",
  className = "",
  multiple = false,
  maxFiles = 1,
  currentImages = [],
  onImagesUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 将文件转换为 base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // 处理文件上传
  const handleFiles = async (files: FileList) => {
    if (files.length === 0) return;

    setIsLoading(true);
    const newImages: UploadedImage[] = [];

    try {
      const filesToProcess = multiple 
        ? Array.from(files).slice(0, maxFiles - currentImages.length)
        : [files[0]];

      for (const file of filesToProcess) {
        if (!file.type.startsWith('image/')) continue;

        const preview = URL.createObjectURL(file);
        const base64 = await fileToBase64(file);
        
        const uploadedImage: UploadedImage = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          file,
          preview,
          base64
        };

        newImages.push(uploadedImage);
      }

      if (multiple && onImagesUpload) {
        onImagesUpload(newImages);
      } else if (!multiple && newImages.length > 0) {
        onImageUpload(newImages[0]);
      }
    } catch (error) {
      console.error('Error processing files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const handleRemove = (e: React.MouseEvent, imageId?: string) => {
    e.stopPropagation();
    if (imageId && multiple && onImagesUpload) {
      const updatedImages = currentImages.filter(img => img.id !== imageId);
      onImagesUpload(updatedImages);
    } else if (onImageRemove) {
      onImageRemove();
    }
  };

  const isMaxReached = multiple && currentImages.length >= maxFiles;

  // 单图模式且已有图片
  if (!multiple && currentImage) {
    return (
      <div className={`relative group ${className}`}>
        <img
          src={currentImage.preview}
          alt="上传的图片"
          className="w-full h-48 object-cover rounded-lg"
        />
        <button
          onClick={(e) => handleRemove(e)}
          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          title="删除图片"
        >
          ×
        </button>
        <button
          onClick={handleClick}
          className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center text-white font-medium"
          title="点击替换图片"
        >
          🔄 替换图片
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>
    );
  }

  // 多图模式且有图片
  if (multiple && currentImages.length > 0) {
    return (
      <div className={className}>
        <div className="grid grid-cols-2 gap-4 mb-4">
          {currentImages.map((image) => (
            <div key={image.id} className="relative group">
              <img
                src={image.preview}
                alt="上传的图片"
                className="w-full h-32 object-cover rounded-lg"
              />
              <button
                onClick={(e) => handleRemove(e, image.id)}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                title="删除此图片"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        
        {!isMaxReached && (
          <div
            onClick={handleClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all
              ${isDragOver 
                ? 'border-primary-purple bg-primary-purple bg-opacity-10' 
                : 'border-gray-600 hover:border-gray-400'
              }
              ${isLoading ? 'pointer-events-none opacity-50' : ''}
            `}
          >
            <div className="flex flex-col items-center">
              <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <p className="text-gray-400 text-sm">
                {isLoading ? '处理中...' : `添加更多图片 (${currentImages.length}/${maxFiles})`}
              </p>
            </div>
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>
    );
  }

  // 空状态
  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all
        ${isDragOver 
          ? 'border-primary-purple bg-primary-purple bg-opacity-10' 
          : 'border-gray-600 hover:border-gray-400'
        }
        ${isLoading ? 'pointer-events-none opacity-50' : ''}
        ${className}
      `}
    >
      <div className="flex flex-col items-center">
        <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p className="text-gray-300 text-lg mb-2">
          {isLoading ? '处理中...' : placeholder}
        </p>
        <p className="text-gray-500 text-sm">
          支持 JPG、PNG、WebP 格式
        </p>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
};

export default ImageUpload;

