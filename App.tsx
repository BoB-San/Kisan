import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import VegetableInfo from './components/VegetableInfo';
import LandCalculator from './components/LandCalculator';
import ConversationMode from './components/ConversationMode';
import { getVegetableInfo, calculateYieldAndCrops, startChatSession } from './services/geminiService';
import type { VegetableData, CalculatorResult, Message } from './types';
import type { Chat } from '@google/genai';

const App: React.FC = () => {
  const [vegetableName, setVegetableName] = useState<string>('');
  const [vegetableData, setVegetableData] = useState<VegetableData | null>(null);
  const [calculatorResult, setCalculatorResult] = useState<CalculatorResult | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState<boolean>(false);
  const [isLoadingCalc, setIsLoadingCalc] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // State for conversation mode
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [chatLanguage, setChatLanguage] = useState<string>('English');


  const resetChat = () => {
    setChatSession(null);
    setMessages([]);
    setIsChatLoading(false);
  };

  const handleSearch = useCallback(async (query: string) => {
    if (!query) return;
    setIsLoadingInfo(true);
    setError(null);
    setVegetableData(null);
    setCalculatorResult(null);
    setVegetableName(query);
    resetChat(); // Reset chat on new search

    try {
      const data = await getVegetableInfo(query);
      setVegetableData(data);
    } catch (e) {
      console.error(e);
      setError('Failed to fetch vegetable information. Please try again.');
    } finally {
      setIsLoadingInfo(false);
    }
  }, []);
  
  const handleCalculate = useCallback(async (landSize: number, landUnit: string, region: string) => {
    if (!vegetableName || !landSize || !region) return;
    setIsLoadingCalc(true);
    setCalculatorResult(null);
    try {
      const result = await calculateYieldAndCrops(vegetableName, landSize, landUnit, region);
      setCalculatorResult(result);
    } catch (e) {
      console.error(e);
      setError('Failed to perform calculation. Please try again.');
    } finally {
      setIsLoadingCalc(false);
    }
  }, [vegetableName]);

  const handleStartChat = useCallback(async (language: string) => {
    if (!vegetableName) return;
    setIsChatLoading(true);
    setChatLanguage(language);
    try {
      const chat = startChatSession(vegetableName, language);
      setChatSession(chat);
      
      const initialPrompt = "Hello, please introduce yourself as an AI farming assistant and ask me what I'd like to know about the crop we are discussing.";
      const response = await chat.sendMessage({ message: initialPrompt });
      const aiGreeting: Message = { role: 'model', text: response.text };
      setMessages([aiGreeting]);
    } catch (e) {
      console.error("Failed to start chat session", e);
      setError("Sorry, couldn't start the conversation. Please try again.");
    } finally {
      setIsChatLoading(false);
    }
  }, [vegetableName]);

  const handleSendMessage = useCallback(async (messageText: string) => {
    if (!chatSession || !messageText) return;

    const userMessage: Message = { role: 'user', text: messageText };
    setMessages(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    try {
      const response = await chatSession.sendMessage({ message: messageText });
      const aiMessage: Message = { role: 'model', text: response.text };
      setMessages(prev => [...prev, aiMessage]);
    } catch (e) {
      console.error("Failed to send message", e);
      const errorMessage: Message = { role: 'model', text: "Sorry, I encountered an error. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  }, [chatSession]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 relative isolate overflow-x-hidden">
       <div 
        className="absolute inset-x-0 top-[-10rem] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[-20rem]" 
        aria-hidden="true"
      >
        <div 
          className="relative left-1/2 -z-10 aspect-[1155/678] w-[36.125rem] max-w-none -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#86efac] to-[#34d399] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" 
          style={{
            clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)'
          }}
        />
      </div>
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-extrabold text-center text-gray-800 mb-4 bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
            Your AI Farming Assistant
          </h2>
          <p className="text-center text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
            Unlock the secrets to successful farming. Enter a vegetable to get a complete guide on cultivation, costs, and market prices.
          </p>
          <SearchBar onSearch={handleSearch} isLoading={isLoadingInfo} />

          {error && <div className="mt-6 text-center text-red-600 bg-red-100 border border-red-400 rounded-lg p-4">{error}</div>}
          
          <div className="mt-10">
            <VegetableInfo data={vegetableData} isLoading={isLoadingInfo} />

            {vegetableData && (
              <>
                 <LandCalculator 
                  vegetableName={vegetableName} 
                  onCalculate={handleCalculate} 
                  result={calculatorResult} 
                  isLoading={isLoadingCalc} 
                />
                <ConversationMode 
                  vegetableName={vegetableName}
                  chatSession={chatSession}
                  messages={messages}
                  isLoading={isChatLoading}
                  language={chatLanguage}
                  onStartChat={handleStartChat}
                  onSendMessage={handleSendMessage}
                />
              </>
            )}
          </div>

        </div>
      </main>
      <footer className="text-center p-8 mt-16">
        <p className="text-sm text-gray-500">Built by Usman and Shraddha.</p>
      </footer>
    </div>
  );
};

export default App;
