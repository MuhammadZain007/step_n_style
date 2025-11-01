import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';

const ChatWidget: React.FC = () => {
  const { 
    customerSession, 
    sendCustomerMessage,
    isChatOpen,
    toggleChat,
    unreadAdminMessages,
    markCustomerMessagesAsRead 
  } = useChat();
  const [inputValue, setInputValue] = useState('');
  const chatBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [customerSession?.messages]);
  
  useEffect(() => {
    if(isChatOpen) {
        markCustomerMessagesAsRead();
    }
  }, [isChatOpen, markCustomerMessagesAsRead]);

  const handleSend = () => {
    if (inputValue.trim()) {
      sendCustomerMessage(inputValue);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <>
      <button
        onClick={() => toggleChat()}
        className="fixed bottom-6 right-6 bg-brand-accent text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center transform hover:scale-110 transition-transform duration-200 z-50"
      >
        <i data-lucide={isChatOpen ? 'x' : 'message-circle'} className="w-8 h-8"></i>
        {!isChatOpen && unreadAdminMessages > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pop">
                {unreadAdminMessages}
            </span>
        )}
      </button>

      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[60vh] bg-gray-900 rounded-lg shadow-2xl flex flex-col border border-gray-700 animate-fadeIn z-50">
          <header className="flex justify-between items-center p-4 bg-gray-800 rounded-t-lg border-b border-gray-700">
            <h3 className="text-lg font-bold">Support Chat</h3>
          </header>

          <div ref={chatBodyRef} className="flex-1 p-4 overflow-y-auto space-y-4">
            {customerSession?.messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-xs md:max-w-sm rounded-lg px-4 py-2 ${
                    message.sender === 'user' ? 'bg-brand-accent text-white' : 'bg-gray-700 text-gray-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                </div>
              </div>
            ))}
             {!customerSession && <p className="text-center text-gray-400">Send a message to start the conversation.</p>}
          </div>

          <div className="p-4 border-t border-gray-700 bg-gray-800 rounded-b-lg">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1 p-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-brand-accent focus:border-brand-accent"
              />
              <button onClick={handleSend} className="bg-brand-accent text-white p-2 rounded-md hover:bg-brand-accent-dark disabled:bg-gray-600">
                <i data-lucide="send" className="w-5 h-5"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatWidget;