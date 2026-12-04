import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  MessageCircle,
  X,
  Send,
  RotateCcw,
  Loader2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export type ChatNavTab = 'welcome' | 'home' | 'scanner' | 'split-sheet' | 'dashboard';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface HelpChatbotProps {
  currentTab: ChatNavTab;
  onNavigateTab: (tab: ChatNavTab) => void;
  docked?: boolean;
}

function renderMessageText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const HelpChatbot: React.FC<HelpChatbotProps> = ({
  currentTab,
  onNavigateTab,
  docked = false,
}) => {
  const { locale, t } = useLanguage();
  const c = t.chatbot;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 'welcome', role: 'model', text: c.welcomeMessage },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const faqCacheRef = useRef<Map<string, string>>(new Map());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortControllerRef.current?.abort();
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
    };
  }, []);

  // Sync the welcome message language if the user switches languages before starting a chat
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ id: 'welcome', role: 'model', text: c.welcomeMessage }];
      }
      return prev;
    });
  }, [locale, c.welcomeMessage]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = window.setTimeout(() => {
        focusTimerRef.current = null;
        inputRef.current?.focus();
      }, 120);
    }
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim().slice(0, 800);
    if (!trimmed || isLoading || inFlightRef.current) return;

    setErrorMessage(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');

    const historyPayload = nextMessages
      .filter((m) => m.id !== 'welcome' && m.id !== userMsg.id)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text.slice(0, 600) }));

    const faqKey =
      historyPayload.length === 0 ? `${locale}:${currentTab}:${trimmed.toLowerCase()}` : null;
    if (faqKey) {
      const cachedReply = faqCacheRef.current.get(faqKey);
      if (cachedReply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `m-${Date.now()}`,
            role: 'model',
            text: cachedReply,
          },
        ]);
        return;
      }
    }

    inFlightRef.current = true;
    setIsLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          currentTab,
          language: locale,
          history: historyPayload,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!mountedRef.current) return;

      if (!response.ok || !data || typeof data.reply !== 'string') {
        const msg =
          data && typeof data.error === 'string' ? data.error : c.errGeneric;
        setErrorMessage(msg);
        return;
      }

      if (faqKey) {
        if (faqCacheRef.current.size >= 20) {
          const oldest = faqCacheRef.current.keys().next().value;
          if (oldest) faqCacheRef.current.delete(oldest);
        }
        faqCacheRef.current.set(faqKey, data.reply);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply,
        },
      ]);
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      if (err instanceof Error && err.name === 'AbortError') {
        setErrorMessage(c.errTimeout);
      } else {
        setErrorMessage(c.errNetwork);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      inFlightRef.current = false;
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    inFlightRef.current = false;
    setIsLoading(false);
    setMessages([{ id: 'welcome', role: 'model', text: c.welcomeMessage }]);
    setErrorMessage(null);
    setInput('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const hasUserAsked = messages.some((m) => m.role === 'user');

  const chatDrawer = (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          key="help-chat-panel"
          aria-label={c.panelAria}
          initial={
            shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }
          }
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className={`${
            docked
              ? 'no-print fixed bottom-16 right-4 z-50 sm:right-8 '
              : ''
          }flex h-[min(540px,76vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl`}
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-zinc-800 bg-[#0E0E11] px-4 py-3.5">
              <div className="min-w-0">
                <h2 className="font-display truncate text-sm font-bold text-white">
                  {c.headerTitle}
                </h2>
                <p className="truncate text-[11px] text-zinc-400">
                  {c.headerSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleReset}
                  title={c.resetAria}
                  aria-label={c.resetAria}
                  className="studio-btn-secondary inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={c.closeAria}
                  className="studio-btn-secondary inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Quick Navigation Shortcuts */}
            <div className="flex items-center gap-2 border-b border-zinc-800/80 bg-[#0B0B0D] px-4 py-2 text-[11px]">
              <span className="text-zinc-500 shrink-0">{c.shortcutsLabel}</span>
              <button
                type="button"
                onClick={() => {
                  onNavigateTab('scanner');
                }}
                className="inline-flex items-center gap-1 rounded border border-zinc-800 bg-zinc-900/90 px-2 py-1 font-medium text-zinc-300 hover:border-[#D4AF37]/60 hover:text-white whitespace-nowrap shrink-0"
              >
                <span>{c.shortcutScanner}</span>
                <ArrowUpRight className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateTab('split-sheet');
                }}
                className="inline-flex items-center gap-1 rounded border border-zinc-800 bg-zinc-900/90 px-2 py-1 font-medium text-zinc-300 hover:border-[#D4AF37]/60 hover:text-white whitespace-nowrap shrink-0"
              >
                <span>{c.shortcutSplitSheet}</span>
                <ArrowUpRight className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#D4AF37] font-medium text-zinc-950'
                        : 'border border-zinc-800 bg-[#09090B] text-zinc-200'
                    }`}
                  >
                    {msg.role === 'model' ? renderMessageText(msg.text) : msg.text}
                  </div>
                </div>
              ))}

              {/* Starter Suggested Questions */}
              {!hasUserAsked && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-medium text-zinc-500">
                    {c.starterHeading}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {c.starterQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        disabled={isLoading}
                        className="studio-btn-secondary w-full rounded-lg border border-zinc-800 bg-[#0D0D10] px-3 py-2 text-left text-xs text-zinc-300 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-xs text-zinc-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D4AF37]" aria-hidden="true" />
                    <span>{c.typingLabel}</span>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div
                  className="flex items-start gap-2 rounded-lg border border-red-900/70 bg-[#18080A] px-3 py-2.5 text-xs text-red-200"
                  role="alert"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="border-t border-zinc-800 bg-[#0E0E11] p-3"
            >
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  placeholder={c.inputPlaceholder}
                  className="max-h-24 min-h-[40px] flex-1 resize-none rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2.5 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus-visible:ring-[#D4AF37] disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label={c.sendAria}
                  className="studio-cta inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37] text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
        </motion.section>
      )}
    </AnimatePresence>
  );

  return (
    <div
      className={
        docked
          ? 'no-print flex items-center'
          : 'no-print fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3'
      }
    >
      {/* Chat Drawer */}
      {docked && typeof document !== 'undefined'
        ? createPortal(chatDrawer, document.body)
        : chatDrawer}

      {/* Compact Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? c.closeToggleAria : c.openAria}
        className={`studio-cta inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/60 bg-[#15130D] px-3.5 text-xs font-semibold text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#1E1A10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
          docked ? 'h-10' : 'h-11 px-4 shadow-lg'
        }`}
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4" aria-hidden="true" />
            <span>{c.toggleOpenLabel}</span>
          </>
        ) : (
          <>
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{c.toggleClosedLabel}</span>
          </>
        )}
      </button>
    </div>
  );
};
