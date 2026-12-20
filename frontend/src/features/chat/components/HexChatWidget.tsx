import { type FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Loader2,
  Send,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useTranslation } from '../../../shared/i18n';
import { useHexChat } from '../hooks/useHexChat';
import { HexChatAvatar } from './HexChatAvatar';
import { HexChatLauncher } from './HexChatLauncher';

interface HexChatWidgetProps {
  moves: string[];
}

export function HexChatWidget({ moves }: HexChatWidgetProps) {
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const { messages, isSending, sendMessage, clearMessages } = useHexChat({
    moves,
    networkErrorText: t('chat.errorNetwork'),
  });

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, messages, isSending]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || isSending) return;
    setInput('');
    await sendMessage(text);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label={t('chat.title')}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed right-3 bottom-[calc(11.5rem+env(safe-area-inset-bottom))] z-50 flex h-[min(58dvh,460px)] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-emerald-400/45 bg-[#0e0a17]/95 text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.88),0_0_32px_rgba(0,255,136,0.16)] backdrop-blur-xl sm:right-9 sm:bottom-40 sm:h-[min(68dvh,500px)] md:right-12 md:bottom-44 md:max-w-[400px] lg:right-14 lg:bottom-48"
          >
            <header className="flex items-center justify-between gap-2 border-b border-emerald-400/20 bg-black/55 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="h-11 w-11 shrink-0">
                  <HexChatAvatar isHovered={isSending} className="h-full w-full" />
                </div>
                <div className="leading-tight">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm uppercase tracking-wider text-white">
                      {t('chat.title')}
                    </h2>
                    <span className="rounded bg-rose-500/90 px-1.5 py-0.5 font-mono text-[9px] font-black tracking-wider text-[#19050b]">
                      LIVE-AI
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-emerald-300/80">
                    {t('chat.subtitle')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={clearMessages}
                    disabled={isSending}
                    aria-label={t('chat.clear')}
                    title={t('chat.clear')}
                    className="cursor-pointer rounded-lg border border-transparent p-1.5 text-zinc-400 transition hover:border-white/15 hover:text-white disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={t('common.close')}
                  className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-400 transition hover:border-rose-400/50 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-white/[0.02] px-3 py-1.5">
              {moves.map((move, idx) => (
                <span
                  key={`${move}-${idx}`}
                  className="rounded-md border border-emerald-400/25 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200"
                >
                  {move}
                </span>
              ))}
            </div>

            <div className="cyber-scroll flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
              <div className="flex justify-start">
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-emerald-400/35 bg-black/55 px-3 py-2 text-xs leading-relaxed text-zinc-100">
                  {t('chat.welcome')}
                </div>
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'rounded-tr-sm border border-rose-400/45 bg-rose-500/18 text-white'
                        : msg.isError
                          ? 'flex items-start gap-2 rounded-tl-sm border border-rose-500/55 bg-rose-950/60 text-rose-100'
                          : 'rounded-tl-sm border border-emerald-400/35 bg-black/55 text-zinc-100'
                    }`}
                  >
                    {msg.isError && (
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    )}
                    <div>
                      <p>{msg.text}</p>
                      {msg.toolUsed && (
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                          <Wrench className="h-2.5 w-2.5" />
                          {t('chat.toolBadge', { tool: msg.toolUsed })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-emerald-400/30 bg-black/55 px-3 py-2 font-mono text-[11px] text-emerald-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{t('chat.thinking')}</span>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                void handleSubmit(e);
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-black/55 p-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chat.placeholder')}
                maxLength={1000}
                disabled={isSending}
                className="flex-1 rounded-xl border border-white/15 bg-[#0b0812] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none transition focus:border-emerald-400 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label={t('chat.send')}
                title={t('chat.send')}
                className="clip-cyber inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-[0_0_16px_rgba(255,42,85,0.4)] transition hover:from-rose-500 hover:to-pink-500 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <HexChatLauncher onClick={() => setIsOpen((prev) => !prev)} />
    </>
  );
}
