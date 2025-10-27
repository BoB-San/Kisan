import React, { useState } from 'react';
import type { CalculatorResult, ProfitableCrop } from '../types';
import { INDIAN_STATES } from '../types';
import Card from './Card';
import LoadingSpinner from './LoadingSpinner';

interface LandCalculatorProps {
  vegetableName: string;
  onCalculate: (landSize: number, landUnit: string, region: string) => void;
  result: CalculatorResult | null;
  isLoading: boolean;
}

const LandCalculator: React.FC<LandCalculatorProps> = ({ vegetableName, onCalculate, result, isLoading }) => {
  const [landSize, setLandSize] = useState<string>('');
  const [landUnit, setLandUnit] = useState<string>('acre');
  const [region, setRegion] = useState<string>(INDIAN_STATES[0]);
  const [error, setError] = useState<string>('');

  const handleCalculateClick = () => {
    const size = parseFloat(landSize);
    if (isNaN(size) || size <= 0) {
      setError('Please enter a valid land size.');
      return;
    }
    setError('');
    onCalculate(size, landUnit, region);
  };
  
  return (
    <div className="mt-8 p-6 md:p-8 bg-white/60 rounded-2xl shadow-sm backdrop-blur-sm border border-gray-200/50">
      <h3 className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-6">
        Land Profitability Calculator
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mb-6">
        <div className="md:col-span-1">
          <label htmlFor="landSize" className="block text-sm font-medium text-gray-700 mb-1 ml-3">
            Land Size
          </label>
          <input
            id="landSize"
            type="number"
            value={landSize}
            onChange={(e) => setLandSize(e.target.value)}
            placeholder="e.g., 5"
            className="w-full px-4 py-3 text-gray-700 bg-white/80 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="md:col-span-1">
          <label htmlFor="landUnit" className="block text-sm font-medium text-gray-700 mb-1 ml-3">
            Unit
          </label>
          <select
            id="landUnit"
            value={landUnit}
            onChange={(e) => setLandUnit(e.target.value)}
            className="w-full px-4 py-3 text-gray-700 bg-white/80 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="acre">Acre</option>
            <option value="hectare">Hectare</option>
            <option value="bigha">Bigha</option>
          </select>
        </div>
        <div className="md:col-span-1">
          <label htmlFor="region" className="block text-sm font-medium text-gray-700 mb-1 ml-3">
            Region
          </label>
           <select
            id="region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full px-4 py-3 text-gray-700 bg-white/80 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {INDIAN_STATES.map(state => <option key={state} value={state}>{state}</option>)}
          </select>
        </div>
        <button
          onClick={handleCalculateClick}
          disabled={isLoading || !landSize}
          className="w-full flex items-center justify-center px-4 py-3 font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 rounded-full hover:from-emerald-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:from-emerald-400 disabled:to-green-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
        >
          {isLoading ? (
            <>
              <LoadingSpinner />
              <span className="ml-2">Calculating...</span>
            </>
          ) : (
            'Calculate'
          )}
        </button>
      </div>
      {error && <p className="text-red-500 text-center mb-4">{error}</p>}
      
      {result && (
        <div className="mt-6 border-t border-gray-200 pt-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a1 1 0 011-1h14a1 1 0 011 1v4.293zM5 6a1 1 0 100 2 1 1 0 000-2zm4 0a1 1 0 100 2 1 1 0 000-2z" />
                        </svg>
                        Potential Yield for {vegetableName}
                    </h4>
                    <p className="text-3xl font-bold text-emerald-600">{result.potentialYield}</p>
                </div>
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                    <h4 className="text-lg font-semibold text-gray-800 mb-2 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M8.433 7.418c.155-.103.346-.196.552-.257m-4.881 2.542A4.5 4.5 0 014.5 6.5a4.5 4.5 0 016.433 3.418" />
                          <path fillRule="evenodd" d="M14.5 6.5a4.5 4.5 0 01-2.582 4.076a.5.5 0 01-.418-.696A3.5 3.5 0 0013.5 6.5a.5.5 0 011 0z" clipRule="evenodd" />
                          <path d="M12.5 10.5a.5.5 0 011 0v1a.5.5 0 01-1 0v-1zM11 11.5a.5.5 0 00-1 0v1a.5.5 0 001 0v-1zM10.5 13.5a.5.5 0 011 0v1a.5.5 0 01-1 0v-1zM9 12.5a.5.5 0 00-1 0v1a.5.5 0 001 0v-1z" />
                          <path d="M4 11.5a.5.5 0 01.5-.5h1a.5.5 0 01.5.5v1a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5v-1zM6.5 13a.5.5 0 000 1h1a.5.5 0 000-1h-1zM4 14.5a.5.5 0 01.5-.5h1a.5.5 0 01.5.5v1a.5.5 0 01-.5-.5h-1a.5.5 0 01-.5-.5v-1z" />
                        </svg>
                        Profitable Crop Alternatives
                    </h4>
                    <div className="space-y-3 mt-4">
                        {result.profitableCrops.map((crop: ProfitableCrop) => (
                            <div key={crop.name} className="p-3 bg-white/70 border border-gray-200 rounded-lg shadow-sm">
                                <p className="font-bold text-blue-800">{crop.name}</p>
                                <p className="text-sm text-gray-600 mt-1">{crop.reason}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default LandCalculator;
