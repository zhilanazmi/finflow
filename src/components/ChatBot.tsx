import React, { useState, useRef, useEffect } from 'react';
import { Send, X, MessageCircle, Bot, RotateCcw } from 'lucide-react';
import { getChatResponse } from '../lib/gemini';
import { ChatMessage } from '../types';

interface ChatBotProps {
  position?: 'floating' | 'sidebar';
  onClose?: () => void;
}

const defaultBotMessage: ChatMessage = {
  id: '1',
  text: 'Halo! Saya FinFlow Assistant. Saya bisa bantu soal fitur aplikasi, laporan, dan pertanyaan keuangan dasar.',
  sender: 'bot',
  timestamp: new Date(),
};

const ChatBot: React.FC<ChatBotProps> = ({ position = 'floating', onClose }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const savedHistory = localStorage.getItem('finflow_chat_history');
      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory);
        return parsedHistory.map((msg: { id?: string; timestamp: string; text: string; sender: 'user' | 'bot' }) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
          id: msg.id || Date.now().toString() + Math.random().toString(36).substring(2, 9),
        }));
      }
    } catch (error) {
      console.log('Tidak dapat mengakses localStorage:', error);
    }
    return [defaultBotMessage];
  });
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen || position === 'sidebar') scrollToBottom();
  }, [messages, isOpen, position]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'finflow_chat_history' && e.newValue) {
        try {
          const newHistory = JSON.parse(e.newValue);
          setMessages(
            newHistory.map((msg: { id?: string; timestamp: string; text: string; sender: 'user' | 'bot' }) => ({
              ...msg,
              timestamp: new Date(msg.timestamp),
            }))
          );
        } catch (error) {
          console.error('Error parsing chat history:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await getChatResponse(inputMessage);
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prevMessages) => [...prevMessages, botMessage]);

      try {
        const savedHistory = localStorage.getItem('finflow_chat_history');
        const chatHistory = savedHistory ? JSON.parse(savedHistory) : [];
        const updatedHistory = [...chatHistory.slice(-18), userMessage, botMessage];
        localStorage.setItem('finflow_chat_history', JSON.stringify(updatedHistory));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: 'Maaf, terjadi kesalahan. Silakan coba lagi nanti.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (onClose && !isOpen) onClose();
  };

  const resetChat = () => {
    const newDefaultMessage = { ...defaultBotMessage, id: Date.now().toString(), timestamp: new Date() };
    setMessages([newDefaultMessage]);
    localStorage.setItem('finflow_chat_history', JSON.stringify([newDefaultMessage]));
  };

  const suggestionChips = [
    { text: 'Tambah transaksi', query: 'Bagaimana cara menambahkan transaksi baru?' },
    { text: 'Lihat laporan', query: 'Bagaimana cara melihat laporan keuangan?' },
    { text: 'Analitik cerdas', query: 'Apa itu fitur Analitik Cerdas?' },
  ];

  const financeChips = [
    { text: 'Saldo saya', query: 'Berapa total saldo saya saat ini?' },
    { text: 'Pengeluaran bulan ini', query: 'Rangkum pengeluaran saya bulan ini' },
    { text: 'Kategori terbesar', query: 'Apa kategori pengeluaran terbesar saya?' },
    { text: 'Insight saya', query: 'Berikan insight keuangan saya' },
    { text: 'Prediksi', query: 'Prediksi pengeluaran bulan depan' },
  ];

  const handleSuggestionClick = (query: string) => {
    setInputMessage(query);
    setTimeout(() => handleSendMessage(), 100);
  };

  const renderChatWindow = () => {
    return (
      <div
        className={`${position === 'floating' ? 'fixed bottom-44 lg:bottom-24 sm:absolute sm:bottom-20 right-0 sm:right-0 animate-slide-up' : ''} w-[calc(100vw-32px)] sm:w-80 md:w-96 max-w-md h-[55vh] sm:h-[560px] neo-panel bg-[#fff8ea] flex flex-col overflow-hidden`}
      >
        <div className="bg-[#4f7c82] p-3 sm:p-4 flex items-center justify-between border-b-[3px] border-[#221f1a]">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="relative neo-card bg-[#fff8ea] p-2 rounded-[14px]">
              <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-[#221f1a]" />
              <span className="absolute -bottom-1 -right-1 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-[#87986a] border border-[#221f1a] rounded-full animate-pulse"></span>
            </div>
            <div>
              <h3 className="text-white font-black uppercase text-sm sm:text-base">FinFlow Assistant</h3>
              <p className="text-[10px] sm:text-xs text-[#d9ecef] font-semibold">Tanya fitur, data, dan insight</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={resetChat} className="neo-button bg-[#f9d66f] p-2 text-[#221f1a] focus-ring" title="Reset chat">
              <RotateCcw className="w-4 h-4" />
            </button>
            {position === 'floating' && (
              <button onClick={toggleChat} className="neo-button bg-[#f2c1af] p-2 text-[#221f1a] focus-ring">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4 bg-[#f7edd9]">
          {messages.length > 0 ? (
            messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {message.sender === 'bot' && (
                  <div className="hidden sm:flex flex-shrink-0 h-8 w-8 rounded-full bg-[#4f7c82] border-[3px] border-[#221f1a] items-center justify-center mr-2 mt-1">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[85%] sm:max-w-[80%] p-3 rounded-[18px] text-sm border-[3px] border-[#221f1a] ${message.sender === 'user' ? 'bg-[#f9d66f] text-[#221f1a]' : 'bg-[#fff8ea] text-[#221f1a]'}`}>
                  <p className="text-xs sm:text-sm whitespace-pre-wrap break-words font-semibold">{message.text}</p>
                  <p className="text-[10px] sm:text-xs mt-1 text-[#7b6d60] font-semibold">{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                {message.sender === 'user' && (
                  <div className="hidden sm:flex flex-shrink-0 h-8 w-8 rounded-full bg-[#f9d66f] border-[3px] border-[#221f1a] items-center justify-center ml-2 mt-1">
                    <span className="text-[#221f1a] text-xs font-black">U</span>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-[#7b6d60] text-sm font-semibold">Belum ada pesan. Mulai chat sekarang.</p>
            </div>
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="hidden sm:flex flex-shrink-0 h-8 w-8 rounded-full bg-[#4f7c82] border-[3px] border-[#221f1a] items-center justify-center mr-2 mt-1">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="bg-[#fff8ea] text-[#221f1a] border-[3px] border-[#221f1a] p-3 rounded-[18px] max-w-[85%] sm:max-w-[80%]">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-[#4f7c82]/30 border-t-[#4f7c82] rounded-full animate-spin"></div>
                  <p className="text-xs sm:text-sm text-[#7b6d60] font-semibold">Assistant sedang mengetik...</p>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {messages.length <= 2 && !isLoading && (
          <div className="px-3 sm:px-4 py-3 border-t-[3px] border-[#221f1a] bg-[#fff4d6]">
            <p className="text-[10px] sm:text-xs text-[#7b6d60] mb-2 font-black uppercase tracking-[0.12em]">Mulai cepat</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {suggestionChips.map((chip, index) => (
                <button key={index} onClick={() => handleSuggestionClick(chip.query)} className="neo-button text-[10px] sm:text-xs bg-[#d7e6df] text-[#221f1a] px-3 py-1.5 font-black uppercase">
                  {chip.text}
                </button>
              ))}
            </div>

            <p className="text-[10px] sm:text-xs text-[#7b6d60] mb-2 font-black uppercase tracking-[0.12em]">Tanya data</p>
            <div className="flex flex-wrap gap-2">
              {financeChips.map((chip, index) => (
                <button key={index} onClick={() => handleSuggestionClick(chip.query)} className="neo-button text-[10px] sm:text-xs bg-[#f9d66f] text-[#221f1a] px-3 py-1.5 font-black uppercase">
                  {chip.text}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="p-3 border-t-[3px] border-[#221f1a] bg-[#fff8ea]">
          <div className="flex items-center space-x-2">
            <input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Tanyakan sesuatu..."
              className="neo-input flex-1 p-3 text-sm font-semibold text-[#221f1a] placeholder:text-[#8a7e70] focus:outline-none"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className={`neo-button p-3 ${!inputMessage.trim() || isLoading ? 'bg-[#c8b79c] text-[#5f5649] opacity-70 cursor-not-allowed' : 'bg-[#4f7c82] text-white'}`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 flex justify-between items-center">
            <p className="text-[10px] sm:text-xs text-[#7b6d60] font-semibold">Powered by Gemini AI</p>
            <button onClick={resetChat} className="text-[10px] sm:text-xs text-[#8e5a3c] hover:text-[#221f1a] font-black uppercase">Reset Chat</button>
          </div>
        </div>
      </div>
    );
  };

  if (position === 'sidebar') return renderChatWindow();

  return (
    <div className="fixed bottom-28 lg:bottom-6 right-24 z-50">
      <button
        onClick={toggleChat}
        className={`flex items-center justify-center p-3 sm:p-4 rounded-full border-[3px] border-[#221f1a] shadow-[4px_4px_0_0_#221f1a] transition-all duration-300 ${isOpen ? 'bg-[#cb6d51]' : 'bg-[#4f7c82]'}`}
        aria-label="Chat dengan Asisten AI"
      >
        {isOpen ? (
          <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        ) : (
          <div className="relative">
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-2 h-2 sm:w-3 sm:h-3 bg-[#87986a] border border-[#221f1a] rounded-full animate-pulse"></span>
          </div>
        )}
      </button>

      {isOpen && renderChatWindow()}
    </div>
  );
};

export default ChatBot;
