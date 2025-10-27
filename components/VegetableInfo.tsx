import React from 'react';
import type { VegetableData } from '../types';
import Card from './Card';
import LoadingSpinner from './LoadingSpinner';

interface VegetableInfoProps {
  data: VegetableData | null;
  isLoading: boolean;
}

const icons = {
  grow: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  considerations: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  price: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
  time: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  costs: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>,
  harvest: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
  pairing: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
};

// FIX: Changed JSX.Element to React.ReactNode to resolve 'Cannot find namespace JSX' error.
const StatCard = ({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) => (
    <div className="bg-emerald-50/50 border border-emerald-200/80 p-6 rounded-2xl text-center flex flex-col items-center justify-center transition-all duration-300 hover:shadow-lg hover:border-emerald-300">
      <div className="text-emerald-500 mb-3">{icon}</div>
      <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">{title}</h4>
      <p className="text-3xl font-bold text-emerald-700">{value}</p>
    </div>
  );

const VegetableInfo: React.FC<VegetableInfoProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="text-center p-10 mt-8 bg-white/70 backdrop-blur-sm rounded-2xl shadow-md border border-gray-100">
        <div className="flex justify-center items-center mb-4">
          <LoadingSpinner />
        </div>
        <p className="mt-4 text-lg text-emerald-700 font-semibold animate-pulse">
          Generating your custom farming guide...
        </p>
        <p className="text-gray-500 mt-2">Please wait a moment. Good things are growing!</p>
      </div>
    );
  }


  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <StatCard title="Market Price (India)" value={data.marketPriceIndia} icon={icons.price} />
            <StatCard title="Growth Time" value={data.growthTime} icon={icons.time} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="How to Grow" icon={icons.grow}>
                <p className="whitespace-pre-wrap">{data.howToGrow}</p>
            </Card>
            <Card title="Key Considerations" icon={icons.considerations}>
                <p className="whitespace-pre-wrap">{data.keyConsiderations}</p>
            </Card>
        </div>
        <Card title="Estimated Costs" icon={icons.costs} className="md:col-span-2">
          <ul className="list-disc list-inside space-y-2 text-md">
            <li><strong className="font-semibold">Seeds:</strong> {data.estimatedCosts.seeds}</li>
            <li><strong className="font-semibold">Infrastructure:</strong> {data.estimatedCosts.infrastructure}</li>
            <li><strong className="font-semibold">Other Expenses:</strong> {data.estimatedCosts.other}</li>
          </ul>
        </Card>
        <Card title="Post-Harvest Handling" icon={icons.harvest} className="md:col-span-2">
          <p className="whitespace-pre-wrap">{data.postHarvest}</p>
        </Card>
        <Card title="Crop Pairings" icon={icons.pairing} className="md:col-span-2">
          <ul className="flex flex-wrap gap-3">
            {data.cropPairings.map((crop, index) => (
              <li key={index} className="bg-emerald-100 text-emerald-800 text-center text-sm font-medium py-2 px-4 rounded-full">{crop}</li>
            ))}
          </ul>
        </Card>
    </div>
  );
};

export default VegetableInfo;