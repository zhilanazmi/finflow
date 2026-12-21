import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { popVariants, pressable } from '../lib/motion';
import { Send, X, MessageCircle, Bot, RotateCcw } from 'lucide-react';
import { getChatResponse } from '../lib/assistant';
import { ChatMessage } from '../types';

interface ChatBotProps {
  position?: 'floating' | 'sidebar';
  onClose?: () => void;
}

const defaultBotMessage: ChatMessage = {
  id: '1',
  text: 'Halo! Saya FinFlow Assistant. Tanyakan apa saja, soal fitur FinFlow, data keuangan Anda, atau topik lain.',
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
    { text: 'Tanya apa saja', query: 'Beri saya tips mengatur keuangan bulanan yang realistis' },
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
      <motion.div
        key="chat-window"
        variants={popVariants}
        initial="hidden"
        animate="show"
        exit="exit"
        className={`${position === 'floating' ? 'fixed bottom-[12.5rem] lg:bottom-24 sm:absolute sm:bottom-20 right-0 sm:right-0 origin-bottom-right' : ''} w-[calc(100vw-32px)] sm:w-80 md:w-96 max-w-md h-[55vh] sm:h-[560px] soft-panel bg-surface flex flex-col overflow-hidden`}
      >
        <div className="bg-teal p-3 sm:p-4 flex items-center justify-between border-b border-line">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="relative soft-card bg-surface p-2 rounded-[14px]">
              <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-ink" />
              <span className="absolute -bottom-1 -right-1 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-olive border border-line rounded-full animate-pulse"></span>
            </div>
            <div>
              <h3 className="text-white font-bold text-sm sm:text-base">FinFlow Assistant</h3>
              <p className="text-xs sm:text-xs text-teal-soft font-semibold">Tanya apa saja, dibantu AI</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={resetChat} className="soft-button bg-mustard p-2 text-ink focus-ring" title="Reset chat">
              <RotateCcw className="w-4 h-4" />
            </button>
            {position === 'floating' && (
              <button onClick={toggleChat} className="soft-button bg-terracotta-soft p-2 text-ink focus-ring">
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4 bg-surface-soft">
          {messages.length > 0 ? (
            messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {message.sender === 'bot' && (
                  <div className="hidden sm:flex flex-shrink-0 h-8 w-8 rounded-full bg-teal border border-line items-center justify-center mr-2 mt-1">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[85%] sm:max-w-[80%] p-3 rounded-[18px] text-sm border border-line ${message.sender === 'user' ? 'bg-mustard text-ink' : 'bg-surface text-ink'}`}>
                  <p className="text-xs sm:text-sm whitespace-pre-wrap break-words font-semibold">{message.text}</p>
                  <p className="text-xs sm:text-xs mt-1 text-muted font-semibold">{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                {message.sender === 'user' && (
                  <div className="hidden sm:flex flex-shrink-0 h-8 w-8 rounded-full bg-mustard border border-line items-center justify-center ml-2 mt-1">
                    <span className="text-ink text-xs font-bold">U</span>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-muted text-sm font-semibold">Belum ada pesan. Mulai chat sekarang.</p>
            </div>
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="hidden sm:flex flex-shrink-0 h-8 w-8 rounded-full bg-teal border border-line items-center justify-center mr-2 mt-1">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="bg-surface text-ink border border-line p-3 rounded-[18px] max-w-[85%] sm:max-w-[80%]">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-teal/30 border-t-[#16c784] rounded-full animate-spin"></div>
                  <p className="text-xs sm:text-sm text-muted font-semibold">Assistant sedang mengetik...</p>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {messages.length <= 2 && !isLoading && (
          <div className="px-3 sm:px-4 py-3 border-t border-line bg-surface-soft">
            <p className="text-xs sm:text-xs text-muted mb-2 font-bold tracking-normal">Mulai cepat</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {suggestionChips.map((chip, index) => (
                <button key={index} onClick={() => handleSuggestionClick(chip.query)} className="soft-button text-xs sm:text-xs bg-teal-soft text-ink px-3 py-1.5 font-bold ">
                  {chip.text}
                </button>
              ))}
            </div>

            <p className="text-xs sm:text-xs text-muted mb-2 font-bold tracking-normal">Tanya data</p>
            <div className="flex flex-wrap gap-2">
              {financeChips.map((chip, index) => (
                <button key={index} onClick={() => handleSuggestionClick(chip.query)} className="soft-button text-xs sm:text-xs bg-mustard text-ink px-3 py-1.5 font-bold ">
                  {chip.text}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="p-3 border-t border-line bg-surface">
          <div className="flex items-center space-x-2">
            <input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Tanyakan sesuatu..."
              className="soft-input flex-1 p-3 text-sm font-semibold text-ink placeholder:text-muted focus:outline-none"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className={`soft-button p-3 ${!inputMessage.trim() || isLoading ? 'bg-sand text-muted opacity-70 cursor-not-allowed' : 'bg-teal text-white'}`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 flex justify-between items-center">
            <p className="text-xs sm:text-xs text-muted font-semibold">Jawaban AI bisa keliru, cek angka penting di laporan.</p>
            <button onClick={resetChat} className="text-xs sm:text-xs text-terracotta-deep hover:text-ink font-bold ">Reset Chat</button>
          </div>
        </div>
      </motion.div>
    );
  };

  if (position === 'sidebar') return renderChatWindow();

  return (
    <div className="fixed bottom-[8.25rem] right-[5.25rem] z-50 sm:right-24 lg:bottom-6">
      <motion.button
        onClick={toggleChat}
        whileTap={pressable.whileTap}
        transition={pressable.transition}
        className={`flex items-center justify-center p-3 sm:p-4 rounded-full border border-line shadow-soft-sm transition-colors duration-200 ${isOpen ? 'bg-terracotta' : 'bg-teal'}`}
        aria-label="Chat dengan Asisten AI"
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        ) : (
          <div className="relative">
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-2 h-2 sm:w-3 sm:h-3 bg-olive border border-line rounded-full animate-pulse"></span>
          </div>
        )}
      </motion.button>

      <AnimatePresence>{isOpen && renderChatWindow()}</AnimatePresence>
    </div>
  );
};

export default ChatBot;
