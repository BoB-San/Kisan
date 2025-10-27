import React, { useState, useEffect, useRef } from 'react';
import type { Message } from '../types';
import type { Chat } from '@google/genai';

// Add type definition for SpeechRecognition to solve TypeScript error.
// This is part of the Web Speech API and might not be in default TS typings.
interface SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

// SpeechRecognition might be prefixed in some browsers
const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const TypingIndicator = () => (
  <div className="flex items-center space-x-1.5 p-3">
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
  </div>
);

interface ConversationModeProps {
  vegetableName: string;
  chatSession: Chat | null;
  messages: Message[];
  isLoading: boolean;
  language: string;
  onStartChat: (language: string) => void;
  onSendMessage: (message: string) => void;
}

const ConversationMode: React.FC<ConversationModeProps> = ({
  vegetableName,
  chatSession,
  messages,
  isLoading,
  language,
  onStartChat,
  onSendMessage,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTalkbackEnabled, setIsTalkbackEnabled] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const mapLanguageToCode = (lang: string) => {
    switch (lang) {
      case 'Hindi': return 'hi-IN';
      case 'Marathi': return 'mr-IN';
      default: return 'en-IN';
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isRecording) {
      try {
        setInputValue(''); // Clear input when listening starts
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        console.error("Could not start recognition:", e);
        setIsRecording(false); // Ensure state is correct on error
      }
    }
  };

  useEffect(() => {
    if (!SpeechRecognitionAPI) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }
    const recognition: SpeechRecognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = mapLanguageToCode(language);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      // Feature: Populate the input field with the transcript for review.
      setInputValue(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsRecording(false);
    }
    recognition.onend = () => {
      setIsRecording(false);
    }
    
    recognitionRef.current = recognition;
  }, [language]);

  useEffect(() => {
    const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
    if (isTalkbackEnabled && lastMessage && lastMessage.role === 'model') {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(lastMessage.text);
      utterance.lang = mapLanguageToCode(language);
      
      utterance.onend = () => {
        // No longer automatically starts listening.
      };
      
      window.speechSynthesis.speak(utterance);
    }
  }, [messages, isTalkbackEnabled, language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);
  
  const handleToggleRecording = () => {
    if (!recognitionRef.current) return;
    
    window.speechSynthesis.cancel();

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      startListening();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const handleToggleTalkback = () => {
    const newTalkbackState = !isTalkbackEnabled;
    setIsTalkbackEnabled(newTalkbackState);
    if (!newTalkbackState) { // If turning off
      window.speechSynthesis.cancel();
      if (isRecording) {
        recognitionRef.current?.stop();
      }
    }
  };
  
  const getPlaceholderText = () => {
    if (isRecording) return "Listening...";
    if (isLoading) return "AI is responding...";
    return "Type or use the mic...";
  }

  if (!chatSession) {
    return (
      <div className="mt-8 p-6 md:p-8 bg-white/60 rounded-2xl shadow-sm backdrop-blur-sm border border-gray-200/50 text-center">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">
          Do you have more questions about {vegetableName}?
        </h3>
        <p className="text-gray-600 mb-6">
          Start a conversation with our AI assistant in your preferred language.
        </p>
        <div className="flex justify-center items-center flex-wrap gap-4">
          <button onClick={() => onStartChat('English')} className="px-6 py-3 font-semibold text-white bg-gradient-to-r from-emerald-500 to-green-600 rounded-full hover:from-emerald-600 hover:to-green-700 transition-all transform hover:scale-105 shadow-md">English</button>
          <button onClick={() => onStartChat('Hindi')} className="px-6 py-3 font-semibold text-white bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full hover:from-blue-600 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-md">हिन्दी (Hindi)</button>
          <button onClick={() => onStartChat('Marathi')} className="px-6 py-3 font-semibold text-white bg-gradient-to-r from-orange-500 to-red-600 rounded-full hover:from-orange-600 hover:to-red-700 transition-all transform hover:scale-105 shadow-md">मराठी (Marathi)</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 flex flex-col h-[70vh] max-h-[800px]">
      <div className="p-4 border-b border-gray-200/80 flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">Conversation about {vegetableName}</h3>
        <button 
          onClick={handleToggleTalkback} 
          className={`p-2 rounded-full transition-colors ${isTalkbackEnabled ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-200 text-gray-500'}`}
          aria-label={isTalkbackEnabled ? "Disable talkback" : "Enable talkback"}
        >
           {isTalkbackEnabled ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
           ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
           )}
        </button>
      </div>
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50/50">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-end ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl whitespace-pre-wrap ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-emerald-500 to-green-500 text-white rounded-br-none shadow-md' 
                  : 'bg-white text-gray-800 rounded-bl-none border border-gray-200/80'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && !isRecording && (
             <div className="flex justify-start">
               <div className="bg-white text-gray-800 rounded-2xl rounded-bl-none border border-gray-200/80">
                 <TypingIndicator />
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-3 border-t border-gray-200/80 bg-white/80">
        <form onSubmit={handleSubmit} className="flex gap-3 items-center">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={getPlaceholderText()}
            disabled={isLoading || isRecording}
            className="flex-grow w-full px-5 py-3 text-gray-700 bg-gray-100 border border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500 transition duration-200"
            aria-label="Chat input"
          />
           {SpeechRecognitionAPI && (
            <button
                type="button"
                onClick={handleToggleRecording}
                disabled={isLoading}
                className={`flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 transform ${
                  isRecording 
                  ? 'bg-red-500 hover:bg-red-600 focus:ring-red-500 animate-pulse scale-110' 
                  : 'bg-blue-500 hover:bg-blue-600 focus:ring-blue-500'
                } disabled:bg-gray-400 disabled:cursor-not-allowed`}
                aria-label={isRecording ? "Stop recording" : "Start recording"}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
            </button>
           )}
          <button
            type="submit"
            disabled={isLoading || isRecording || !inputValue.trim()}
            className="flex-shrink-0 flex items-center justify-center w-12 h-12 bg-gradient-to-r from-emerald-500 to-green-600 rounded-full text-white hover:from-emerald-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:from-emerald-400 disabled:to-green-400 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ConversationMode;
