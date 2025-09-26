import React, { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
  className?: string;
  headerAction?: ReactNode;
}

const Card: React.FC<CardProps> = ({ 
  children, 
  title, 
  className = "",
  headerAction 
}) => {
  return (
    <div className={`glass-effect rounded-xl overflow-hidden ${className}`}>
      {title && (
        <div className="px-6 py-4 border-b border-white border-opacity-10 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {headerAction}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;

