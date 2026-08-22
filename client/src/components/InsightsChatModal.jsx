import React, { useState, useRef, useEffect } from 'react';
import { apiClient } from '../lib/apiClient';
import {
  Bot,
  User,
  Send,
  X,
  Sparkles,
  HelpCircle,
  TrendingUp,
  Target,
  CreditCard,
  RotateCcw,
} from 'lucide-react';

const SUGGESTIONS = [
  'Can I afford to increase my monthly SIP by ₹5,000?',
  'I have ₹2,000, which stock or mutual fund should I invest in?',
  'Is my current portfolio mix too aggressive for my profile?',
  'What should my recommended liquid emergency fund size be?',
];

const INITIAL_MESSAGE = {
  sender: 'assistant',
  text: '👋 Hello! I am your FinConfidence AI Assistant.\n\nI can help you analyze your portfolio, plan your SIP goals, check if an investment matches your risk profile, or find ways to optimize your spending.\n\nHow can I help you today? 😊',
};

const renderBoldSpans = (text) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-white font-sans">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const renderFormattedContent = (content) => {
  if (!content) return null;

  const lines = content.split('\n');
  return (
    <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-sm sm:text-base font-bold text-white mt-3 mb-1 font-sans flex items-center gap-1.5">
              {trimmed.replace('### ', '')}
            </h4>
          );
        }
        if (trimmed.startsWith('---')) {
          return <hr key={idx} className="border-slate-800 my-2" />;
        }
        if (trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span>{renderBoldSpans(trimmed.replace('- ', ''))}</span>
            </div>
          );
        }
        if (trimmed.startsWith('• ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span>{renderBoldSpans(trimmed.replace('• ', ''))}</span>
            </div>
          );
        }
        if (trimmed.match(/^\d+\.\s/)) {
          const num = trimmed.match(/^\d+/)[0];
          const text = trimmed.replace(/^\d+\.\s/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="font-bold text-emerald-400 shrink-0">{num}.</span>
              <span>{renderBoldSpans(text)}</span>
            </div>
          );
        }
        if (trimmed === '') {
          return <div key={idx} className="h-1.5" />;
        }
        return <p key={idx}>{renderBoldSpans(trimmed)}</p>;
      })}
    </div>
  );
};

export const InsightsChatModal = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleResetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  const handleSend = async (questionText = null) => {
    const textToSend = questionText || input;
    if (!textToSend.trim() || loading) return;

    const userMessage = { sender: 'user', text: textToSend.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await apiClient.post('/insights/chat', {
        question: textToSend.trim(),
        chatHistory: messages.slice(-4),
      });

      const assistantMessage = {
        sender: 'assistant',
        text: response.answer || 'I have analyzed your financial context.',
        source: response.source || 'gemini-api',
        model: response.model,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: `Apologies, I encountered an issue: ${err.message || 'Please try again.'}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-2xl h-[620px] rounded-3xl border border-slate-800 shadow-2xl relative flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>FinConfidence AI Assistant</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                  <span>Google Gemini AI</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Grounded strictly in your portfolio & cash flow telemetry</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleResetChat}
              className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
              title="Reset conversation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {messages.map((m, idx) => {
            const isUser = m.sender === 'user';
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs ${
                    isUser
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-emerald-400 border border-slate-700'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`p-3.5 rounded-2xl max-w-[88%] leading-relaxed font-sans ${
                    isUser
                      ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-100 rounded-tr-none whitespace-pre-line'
                      : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
                  }`}
                >
                  {isUser ? m.text : renderFormattedContent(m.text)}
                  {!isUser && (
                    <div className="mt-2 pt-1.5 border-t border-slate-800/60 flex items-center gap-1.5 text-[10px] text-slate-400 font-sans">
                      <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Google Gemini</span>
                      {m.model ? <span className="text-slate-400">({m.model})</span> : null}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-slate-800 text-emerald-400 border border-slate-700 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-400 rounded-tl-none flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className="px-4 py-2 border-t border-slate-800/60 bg-slate-900/40 flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-slate-500 font-semibold uppercase tracking-wider shrink-0 text-[10px]">
            Suggestions:
          </span>
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSend(s)}
              disabled={loading}
              className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 whitespace-nowrap transition-colors shrink-0"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 sm:p-4 border-t border-slate-800/80 bg-slate-900/90 flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask a question about your portfolio, spend, or goals..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
