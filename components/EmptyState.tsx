import React from 'react';
import { Sparkles, MessageSquare, Zap, Shield } from 'lucide-react';

interface EmptyStateProps {
  onSuggestionClick: (text: string) => void;
}

const SUGGESTIONS = [
  "Explain quantum computing in simple terms",
  "Write a haiku about a robot who loves gardening",
  "Debug a Python function for Fibonacci sequence",
  "Plan a 3-day itinerary for Tokyo"
];

const EmptyState: React.FC<EmptyStateProps> = ({ onSuggestionClick }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 animate-fade-in">
      <div className="bg-primary-50 p-4 rounded-full mb-6">
        <Sparkles className="w-12 h-12 text-primary-500" />
      </div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Hello, I'm Leo</h1>
      <p className="text-gray-500 max-w-md mb-10">
        Your advanced AI assistant powered by Gemini. ask me anything, from coding help to creative writing.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
        {SUGGESTIONS.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSuggestionClick(suggestion)}
            className="flex items-center p-4 bg-white border border-gray-200 rounded-xl hover:border-primary-300 hover:shadow-md transition-all text-left group"
          >
            <span className="flex-1 text-sm text-gray-700 group-hover:text-primary-700">{suggestion}</span>
            <MessageSquare size={16} className="text-gray-300 group-hover:text-primary-400" />
          </button>
        ))}
      </div>

      <div className="mt-12 flex gap-8 text-xs text-gray-400">
        <div className="flex items-center gap-1">
          <Zap size={12} />
          <span>Real-time Responses</span>
        </div>
        <div className="flex items-center gap-1">
          <Shield size={12} />
          <span>Private & Secure</span>
        </div>
      </div>
    </div>
  );
};

export default EmptyState;