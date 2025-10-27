import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white/80 border-b border-gray-200/80 sticky top-0 z-20 backdrop-blur-lg">
      <div className="container mx-auto px-4 py-4 flex items-center justify-center">
        <div className="p-2 bg-emerald-100 text-emerald-500 rounded-full mr-3 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.121 15.536c-1.171 1.952-3.07 1.952-4.242 0-1.172-1.953-1.172-5.119 0-7.072 1.171-1.952 3.07-1.952 4.242 0 1.172 1.953 1.172 5.119 0 7.072z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 12a3 3 0 100-6 3 3 0 000 6z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 tracking-tight">
          AgriAI Farming Guide
        </h1>
      </div>
    </header>
  );
};

export default Header;
