import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [placeholder, setPlaceholder] = useState('e.g., Tomato, Carrot, Spinach...');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="bg-white/70 p-2 sm:p-3 rounded-full shadow-lg backdrop-blur-sm border border-gray-200/50">
        <form onSubmit={handleSubmit} className="flex gap-2 sm:gap-3">
            <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-4 sm:pl-6 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
    </svg>
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={placeholder}
                    disabled={isLoading}
                    className="w-full pl-11 sm:pl-14 pr-5 py-4 text-md sm:text-lg text-gray-700 bg-gray-50/50 border border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-400 transition duration-200"
                    onFocus={() => setPlaceholder('')}
                    onBlur={() => setPlaceholder('e.g., Tomato, Carrot, Spinach...')}
                    aria-label="Enter a vegetable name"
                />
            </div>
            <button
                type="submit"
                disabled={isLoading || !query}
                className="flex items-center justify-center px-5 sm:px-8 py-3 font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 rounded-full hover:from-emerald-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:from-emerald-400 disabled:to-green-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
                aria-label="Search for vegetable information"
            >
                {isLoading ? (
                <>
                    <LoadingSpinner />
                    <span className="ml-2 hidden sm:inline">Analyzing...</span>
                </>
                ) : (
                <span className="text-md sm:text-lg">Search</span>
                )}
            </button>
        </form>
    </div>
  );
};

export default SearchBar;
