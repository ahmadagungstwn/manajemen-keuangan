import React, { useState, useRef, useEffect } from 'react';
import { apiRequest } from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { Icon } from './Icon';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const QUICK_PROMPTS = [
  'Ringkasan keuangan bulan ini',
  'Cek saldo semua dompet',
  'Anggaran mana yang hampir habis?',
  'Tampilkan 5 transaksi terbaru',
  'Beri tips hemat dari data saya',
];

export const AIChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Halo! Saya KeuanganKu AI Assistant. Ada yang bisa saya bantu terkait keuangan Anda hari ini?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const sendMessage = async (messageText: string) => {
    const userMessage = messageText.trim();
    if (!userMessage || isLoading) return;

    setInput('');

    // Add user message to history
    const nextMessages = [...messages, { role: 'user', content: userMessage } as Message];
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      // Call backend AI API
      const result = await apiRequest<{ reply: string }>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: nextMessages }),
      });

      setMessages((prev) => [...prev, { role: 'assistant', content: result.reply }]);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Maaf, chat belum bisa memproses permintaan itu. ${getErrorMessage(err, 'Silakan coba sesaat lagi.')}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleQuickPrompt = (prompt: string) => {
    void sendMessage(prompt);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1f665c] text-white shadow-xl hover:bg-[#174d45] hover:scale-105 active:scale-95 transition-all duration-300"
          title="Tanya AI Assistant"
        >
          <Icon name="Sparkles" size={24} weight="fill" />
        </button>
      )}

      {/* Chat Window Card */}
      {isOpen && (
        <div className="flex h-[540px] w-80 flex-col overflow-hidden rounded-3xl border border-zinc-200/50 bg-white/95 shadow-2xl backdrop-blur-xl animate-fade-in dark:border-zinc-800/80 dark:bg-zinc-900/95 sm:w-96">
          
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#1f665c] to-[#174d45] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#4ade80] border border-white/15">
                <Icon name="Sparkles" size={18} weight="bold" />
              </div>
              <div>
                <h3 className="text-sm font-bold m-0 leading-tight">AI Assistant</h3>
                <span className="text-[10px] text-[#4ade80] font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                  Aktif & Siap Membantu
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Icon name="X" size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#1f665c] text-white rounded-tr-none shadow-md'
                      : 'bg-zinc-100 text-zinc-800 rounded-tl-none border border-zinc-200/30 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100'
                  }`}
                >
                  <p className="m-0 whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl rounded-tl-none bg-zinc-100 px-4 py-3 border border-zinc-200/30 shadow-sm flex items-center gap-1 dark:border-zinc-800 dark:bg-zinc-950">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-zinc-100 bg-white/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleQuickPrompt(prompt)}
                  disabled={isLoading}
                  className="shrink-0 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[10px] font-bold text-zinc-600 transition-colors hover:border-[#1f665c] hover:text-[#1f665c] disabled:pointer-events-none disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-[#2dd4bf] dark:hover:text-[#2dd4bf]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Footer Form */}
          <form onSubmit={handleSend} className="border-t border-zinc-100 bg-zinc-50/50 p-4 flex gap-2 dark:border-zinc-800 dark:bg-zinc-950/70">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya saya sesuatu..."
              className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-450 focus:border-[#1f665c] focus:ring-2 focus:ring-[#1f665c]/10 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1f665c] text-white shadow-md hover:bg-[#174d45] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              <Icon name="PaperPlaneRight" size={16} weight="fill" />
            </button>
          </form>

        </div>
      )}
    </div>
  );
};
