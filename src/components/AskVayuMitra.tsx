'use client';

/**
 * @component AskVayuMitra
 * @description Grounded conversational assistant with quick prompt chips
 * for air quality Q&A in English and Hindi.
 */

import { useState, useRef, useEffect } from 'react';
import { t } from '@/lib/i18n';
import type { ChatMessage, Language } from '@/types';

interface AskVayuMitraProps {
  language: Language;
  context: {
    city?: string;
    aqiValue?: number;
    aqiCategory?: string;
  };
}

const QUICK_PROMPTS_EN = [
  'What mask should I use today?',
  'Is it safe for my child to play outside?',
  'How to reduce indoor pollution?',
  'Why is smog worse in winter?',
  'What are the health effects of PM2.5?',
];

const QUICK_PROMPTS_HI = [
  'आज मुझे कौन सा मास्क पहनना चाहिए?',
  'क्या मेरे बच्चे के लिए बाहर खेलना सुरक्षित है?',
  'इनडोर प्रदूषण कैसे कम करें?',
  'सर्दियों में स्मॉग क्यों बढ़ता है?',
  'PM2.5 के स्वास्थ्य प्रभाव क्या हैं?',
];

export default function AskVayuMitra({ language, context }: AskVayuMitraProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const quickPrompts = language === 'hi' ? QUICK_PROMPTS_HI : QUICK_PROMPTS_EN;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: messageText.trim(),
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText.trim(),
          language,
          context,
        }),
      });

      if (!response.ok) {
        throw new Error('Chat request failed');
      }

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.reply,
        timestamp: data.timestamp,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: t('error', language),
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <section className="bg-white rounded-2xl shadow-lg p-6" aria-labelledby="chat-title">
      <h2 id="chat-title" className="text-lg font-semibold text-gray-800 mb-4">
        💬 {t('askVayuMitra', language)}
      </h2>

      {/* Quick Prompt Chips */}
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Quick questions">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => sendMessage(prompt)}
              className="px-3 py-1.5 text-xs bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 transition-colors focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div
        className="max-h-80 overflow-y-auto space-y-3 mb-4 p-3 bg-gray-50 rounded-xl"
        role="log"
        aria-live="polite"
        aria-label="Chat conversation"
      >
        {messages.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">
            {language === 'hi'
              ? 'वायु गुणवत्ता के बारे में कुछ भी पूछें!'
              : 'Ask anything about air quality!'}
          </p>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-xl text-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-sm'
                  : 'bg-white border border-gray-200 text-gray-700 rounded-bl-sm shadow-sm'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              <p className={`text-[10px] mt-1 ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                {msg.timestamp}
              </p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 p-3 rounded-xl rounded-bl-sm shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor="chat-input" className="sr-only">
          {t('chatPlaceholder', language)}
        </label>
        <input
          id="chat-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('chatPlaceholder', language)}
          maxLength={500}
          disabled={loading}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
          aria-label={t('send', language)}
        >
          {t('send', language)}
        </button>
      </form>
    </section>
  );
}
