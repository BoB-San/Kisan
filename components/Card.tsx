import React from 'react';

interface CardProps {
  title: string;
  // FIX: Changed JSX.Element to React.ReactNode to resolve 'Cannot find namespace JSX' error.
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, icon, children, className = '' }) => {
  return (
    <div className={`bg-white/60 p-6 rounded-2xl shadow-sm backdrop-blur-sm border border-gray-200/50 h-full ${className}`}>
      <div className="flex items-center mb-4">
        <div className="text-emerald-600 bg-emerald-100 p-3 rounded-full">{icon}</div>
        <h3 className="ml-4 text-xl font-bold text-gray-800">{title}</h3>
      </div>
      <div className="text-gray-700 space-y-2 leading-relaxed">
        {children}
      </div>
    </div>
  );
};

export default Card;