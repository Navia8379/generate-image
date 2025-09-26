import React from 'react';
import { useApp } from '../../context/AppContext';
import ModeToggle from '../Common/ModeToggle';
import AIOutfitPanel from '../Panels/AIOutfitPanel';
import StyleTransferPanel from '../Panels/StyleTransferPanel';
import ResultPanel from '../Panels/ResultPanel';

const MainLayout: React.FC = () => {
  const { state } = useApp();

  return (
    <div className="min-h-screen bg-primary-dark">
      {/* 主容器 */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* 标题区域 */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">
            AI图像生成器
          </h1>
          <p className="text-gray-300 text-lg">
            AI换装、背景替换和风格转绘
          </p>
        </header>

        {/* 模式切换 */}
        <div className="flex justify-center mb-8">
          <ModeToggle />
        </div>

        {/* 主内容区 - 响应式布局 */}
        <div className="flex flex-col lg:grid lg:grid-cols-5 gap-6 min-h-[70vh]">
          {/* 左侧功能区 - 桌面端2/5，移动端全宽 */}
          <div className="lg:col-span-2 space-y-6 order-1 lg:order-1">
            {state.mode === 'outfit' ? (
              <AIOutfitPanel />
            ) : (
              <StyleTransferPanel />
            )}
          </div>

          {/* 右侧展示区 - 桌面端3/5，移动端全宽，移动端在下方 */}
          <div className="lg:col-span-3 order-2 lg:order-2">
            <ResultPanel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
