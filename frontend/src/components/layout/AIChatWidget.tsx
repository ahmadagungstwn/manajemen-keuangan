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
          className="flex h-13 w-13 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg hover:bg-brand-600 hover:scale-105 active:scale-95 transition-all duration-200"
          title="Tanya AI Assistant"
          aria-label="Buka AI Assistant"
        >
          <Icon name="Sparkles" size={22} weight="fill" />
        </button>
      )}

      {/* Chat Window Card */}
      {isOpen && (
        <div className="flex h-[520px] w-80 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 animate-fade-in sm:w-96">
          
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0a3832] dark:bg-[#072723] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300 border border-teal-400/20">
                <Icon name="Sparkles" size={16} weight="bold" />
              </div>
              <div>
                <h3 className="text-xs font-bold m-0 leading-tight text-white">Asisten Finansial AI</h3>
                <span className="text-[10px] text-teal-300 font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" />
                  Aktif & Siap Membantu
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-teal-200/70 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Tutup AI Chat"
            >
              <Icon name="X" size={16} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-brand-500 text-white rounded-tr-xs shadow-xs'
                      : 'bg-zinc-100 text-zinc-800 rounded-tl-xs border border-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100'
                  }`}
                >
                  <p className="m-0 whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-xl rounded-tl-xs bg-zinc-100 px-3.5 py-2.5 border border-zinc-200/50 shadow-2xs flex items-center gap-1 dark:border-zinc-800 dark:bg-zinc-950">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="border-t border-zinc-100 bg-zinc-50/50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleQuickPrompt(prompt)}
                  disabled={isLoading}
                  className="shrink-0 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[10px] font-medium text-zinc-600 transition-colors hover:border-brand-500 hover:text-brand-600 disabled:pointer-events-none disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-brand-400 dark:hover:text-brand-400"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="border-t border-zinc-100 bg-white p-3 flex gap-2 dark:border-zinc-800 dark:bg-zinc-950">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanyakan analisis keuangan..."
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/10 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:bg-zinc-950"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-xs hover:bg-brand-600 transition-all disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Kirim pesan"
            >
              <Icon name="PaperPlaneRight" size={15} weight="fill" />
            </button>
          </form>

        </div>
      )}
    </div>
  );
};
