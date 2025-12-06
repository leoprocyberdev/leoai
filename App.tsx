import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, StopCircle, RefreshCw, Trash2, Menu } from 'lucide-react';
import { geminiService } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import EmptyState from './components/EmptyState';
import { Message, Role } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar toggle
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize chat on mount
  useEffect(() => {
    geminiService.initChat();
  }, []);

  // Auto-scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto-resize textarea
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    adjustTextareaHeight();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();
    setInputValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    // Add User Message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: userText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Create placeholder for AI response
    const aiMessageId = (Date.now() + 1).toString();
    const aiPlaceholder: Message = {
      id: aiMessageId,
      role: Role.MODEL,
      content: '',
      timestamp: new Date(),
      isStreaming: true
    };

    setMessages(prev => [...prev, aiPlaceholder]);

    try {
      const stream = geminiService.sendMessageStream(userText);
      
      let fullContent = '';

      for await (const chunk of stream) {
        fullContent += chunk;
        
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId 
            ? { ...msg, content: fullContent } 
            : msg
        ));
      }

      // Final update to remove streaming flag
      setMessages(prev => prev.map(msg => 
        msg.id === aiMessageId 
          ? { ...msg, isStreaming: false } 
          : msg
      ));

    } catch (error) {
      console.error("Failed to send message", error);
      setMessages(prev => prev.map(msg => 
        msg.id === aiMessageId 
          ? { ...msg, content: "I'm having trouble connecting right now. Please try again.", isError: true, isStreaming: false } 
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear the conversation?")) {
      setMessages([]);
      geminiService.resetChat();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Sidebar (Desktop: Static, Mobile: Absolute/Drawer) */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-gray-900 text-gray-300 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 flex flex-col
      `}>
        <div className="p-6 flex items-center gap-3 border-b border-gray-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">L</span>
          </div>
          <span className="font-semibold text-white text-xl tracking-tight">Leo AI</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {/* Future history list could go here */}
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3 px-2">Current Session</div>
             <button className="w-full text-left px-3 py-2 rounded-lg bg-gray-800 text-white text-sm truncate border border-gray-700">
               {messages.length > 0 ? messages[0].content : "New Chat"}
             </button>
        </div>

        <div className="p-4 border-t border-gray-800">
           <button 
             onClick={handleClearChat}
             className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
           >
             <Trash2 size={16} />
             Clear Conversation
           </button>
        </div>
      </aside>
      
      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative w-full">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200 z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-600">
            <Menu size={24} />
          </button>
          <span className="font-semibold text-gray-800">Leo AI</span>
          <div className="w-8" /> {/* Spacer for centering */}
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-3xl mx-auto h-full flex flex-col">
            {messages.length === 0 ? (
              <EmptyState onSuggestionClick={(text) => {
                setInputValue(text);
                // Optional: Auto send or just fill input. Let's just fill.
                // If we want auto send, we'd need to bypass the state update lag, 
                // but setting input and letting user press enter is safer UX usually.
                // However, prompt usually implies action. Let's auto-fill the state
                // and maybe focus.
                if (textareaRef.current) {
                    textareaRef.current.value = text;
                    setInputValue(text);
                    adjustTextareaHeight();
                    textareaRef.current.focus();
                }
              }} />
            ) : (
              <div className="flex flex-col pb-4">
                {messages.map((msg) => (
                  <ChatMessage key={msg.id} message={msg} />
                ))}
                <div ref={messagesEndRef} className="h-4" />
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="max-w-3xl mx-auto relative">
            <div className="relative flex items-end gap-2 bg-gray-50 border border-gray-300 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-primary-100 focus-within:border-primary-400 transition-all shadow-sm">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask Leo anything..."
                className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-[150px] min-h-[44px] py-2.5 px-3 text-gray-800 placeholder-gray-400 leading-relaxed"
                rows={1}
              />
              <div className="pb-1 pr-1">
                <button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  className={`
                    p-2 rounded-xl flex items-center justify-center transition-all duration-200
                    ${inputValue.trim() && !isLoading 
                      ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-sm transform hover:scale-105' 
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send size={20} />
                  )}
                </button>
              </div>
            </div>
            <div className="text-center mt-2">
              <p className="text-[10px] text-gray-400">
                AI can make mistakes. Please verify important information.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;