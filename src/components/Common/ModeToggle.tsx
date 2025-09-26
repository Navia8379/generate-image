import React from 'react';
import { useApp } from '../../context/AppContext';
import { AppMode } from '../../types';

const ModeToggle: React.FC = () => {
  const { state, setMode } = useApp();

  const modes: { key: AppMode; label: string }[] = [
    { key: 'outfit', label: 'AI换装及背景' },
    { key: 'style_transfer', label: '风格转绘' },
  ];

  return (
    <div className="glass-effect rounded-xl p-1 inline-flex">
      {modes.map((mode) => (
        <button
          key={mode.key}
          onClick={() => setMode(mode.key)}
          className={`
            px-6 py-3 rounded-lg font-medium transition-all duration-300 text-sm md:text-base
            ${
              state.mode === mode.key
                ? 'bg-gradient-purple text-white shadow-lg transform scale-105'
                : 'text-gray-300 hover:text-white hover:bg-white hover:bg-opacity-10'
            }
          `}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
};

export default ModeToggle;

