import React from 'react';
import { useApp } from '../../context/AppContext';
import { stylePresets } from '../../data/stylePresets';

const StyleSelector: React.FC = () => {
  const { state, toggleStyle } = useApp();

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {stylePresets.map((style) => {
          const isSelected = state.selectedStyles.includes(style.name);
          
          return (
            <button
              key={style.id}
              onClick={() => toggleStyle(style.name)}
              className={`
                relative p-4 rounded-lg border-2 transition-all duration-300 text-center
                ${isSelected
                  ? 'border-primary-purple bg-gradient-purple bg-opacity-20 text-white'
                  : 'border-gray-600 hover:border-gray-400 text-gray-300 hover:text-white bg-black bg-opacity-20'
                }
              `}
            >
              {/* 风格图标占位符 */}
              <div className={`
                w-full h-16 rounded-md mb-3 flex items-center justify-center
                ${isSelected 
                  ? 'bg-gradient-purple bg-opacity-30' 
                  : 'bg-gray-700'
                }
              `}>
                <svg 
                  className="w-8 h-8 opacity-60" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" 
                  />
                </svg>
              </div>
              
              {/* 风格名称 */}
              <div className="text-sm font-medium">
                {style.name}
              </div>

              {/* 选中状态指示器 */}
              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-primary-purple rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path 
                      fillRule="evenodd" 
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
      
      {/* 选择提示 */}
      <div className="mt-4 text-sm text-gray-400 text-center">
        可以选择多个风格进行组合，点击已选风格可取消选择
      </div>
      
      {/* 选中数量提示 */}
      {state.selectedStyles.length > 0 && (
        <div className="mt-2 text-sm text-primary-purple text-center">
          已选择 {state.selectedStyles.length} 个风格
        </div>
      )}
    </div>
  );
};

export default StyleSelector;

