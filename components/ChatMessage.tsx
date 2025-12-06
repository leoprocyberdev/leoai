import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Role } from '../types';
import { Bot, User, Copy, Check } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 group`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser 
            ? 'bg-primary-600 text-white shadow-md' 
            : 'bg-emerald-600 text-white shadow-md'
        }`}>
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>

        {/* Message Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`relative px-5 py-3.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
            isUser 
              ? 'bg-primary-600 text-white rounded-br-none' 
              : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
          }`}>
            
            {message.isError ? (
               <div className="text-red-200">{message.content}</div>
            ) : (
              <div className={`markdown-body ${isUser ? 'text-white' : 'text-gray-800'}`}>
                {isUser ? (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                  <ReactMarkdown
                    components={{
                      code({node, className, children, ...props}) {
                        const match = /language-(\w+)/.exec(className || '')
                        return match ? (
                          <div className="rounded-md overflow-hidden my-2 bg-gray-900 text-gray-100">
                             <div className="px-3 py-1 bg-gray-800 text-xs text-gray-400 font-mono border-b border-gray-700">
                                {match[1]}
                             </div>
                             <div className="p-3 overflow-x-auto">
                                <code className={className} {...props}>
                                  {children}
                                </code>
                             </div>
                          </div>
                        ) : (
                          <code className="bg-gray-100 text-pink-600 px-1 py-0.5 rounded font-mono text-xs" {...props}>
                            {children}
                          </code>
                        )
                      },
                      p: ({children}) => <p className="mb-2 last:mb-0">{children}</p>,
                      ul: ({children}) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                      ol: ({children}) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                      li: ({children}) => <li className="pl-1">{children}</li>,
                      h1: ({children}) => <h1 className="text-xl font-bold mb-2 mt-4">{children}</h1>,
                      h2: ({children}) => <h2 className="text-lg font-bold mb-2 mt-3">{children}</h2>,
                      h3: ({children}) => <h3 className="text-md font-bold mb-1 mt-2">{children}</h3>,
                      blockquote: ({children}) => <blockquote className="border-l-4 border-gray-300 pl-3 italic text-gray-500 my-2">{children}</blockquote>,
                      a: ({children, href}) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{children}</a>,
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>
            )}
            
            {/* Copy Button (Only for AI messages, visible on hover) */}
            {!isUser && !message.isStreaming && !message.isError && (
              <button 
                onClick={handleCopy}
                className="absolute -bottom-6 left-0 p-1 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Copy response"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              </button>
            )}
          </div>
          
          <span className="text-[10px] text-gray-400 mt-1 px-1">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;