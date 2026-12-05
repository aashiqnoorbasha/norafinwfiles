import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Check, Loader2, Mic, MicOff, Sparkles, Volume2, X } from 'lucide-react';
import { useNoraAssistant } from '@/hooks/useNoraAssistant';

const STATUS = {
  off: 'Tap to wake',
  wake: 'Listening for “Hey Nora”',
  command: 'Go ahead, I’m listening',
  thinking: 'Thinking',
  speaking: 'Speaking'
};

export default function NoraDock() {
  const { supported, enabled, mode, interim, messages, error, enable, disable, ask, clear } = useNoraAssistant();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef(null);

  const listening = mode === 'wake' || mode === 'command';
  const status = STATUS[mode] || STATUS.off;

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, interim, open]);

  const handleOrb = () => {
    if (!enabled) {
      if (supported) enable();
      setOpen(true);
      return;
    }
    setOpen(prev => !prev);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    ask(text);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="glass-elevated fixed inset-x-3 bottom-[11.5rem] z-40 mx-auto flex max-h-[58vh] w-auto max-w-md flex-col rounded-3xl p-4"
            aria-label="Nora voice assistant"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-sage/25 text-forest">
                <Sparkles className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-snoozely-text">Nora</p>
                <p className="truncate text-[11px] text-snoozely-muted">{status}</p>
              </div>
              {enabled && (
                <button type="button" onClick={disable} className="icon-btn" aria-label="Stop listening">
                  <MicOff className="h-4 w-4" strokeWidth={1.6} />
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} className="icon-btn" aria-label="Close assistant">
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <div ref={scrollRef} className="no-scrollbar mt-3 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
              {messages.length === 0 && (
                <p className="rounded-2xl rounded-tl-md bg-sage/20 px-3.5 py-3 text-sm font-light leading-relaxed text-snoozely-text">
                  Hi, I’m Nora. Say <span className="font-medium">“Hey Nora”</span> and ask about your sleep, a nap, or your habits — or tell me last night’s bedtime and wake-up time and I’ll log it.
                </p>
              )}

              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm font-light leading-relaxed ${
                      message.role === 'user'
                        ? 'rounded-br-md bg-sage/30 text-snoozely-text'
                        : 'rounded-bl-md border border-snoozely-border bg-ivory text-snoozely-text'
                    }`}
                  >
                    {message.text}
                    {message.note && (
                      <span className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-indigo-400">
                        <Check className="h-3 w-3" strokeWidth={2} />
                        {message.note}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {interim && <p className="text-xs italic text-snoozely-muted">“{interim}”</p>}

              {mode === 'thinking' && (
                <div className="flex items-center gap-2 text-xs text-snoozely-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                  Looking at your nights…
                </div>
              )}

              {error && <p className="text-xs leading-relaxed text-red-400">{error}</p>}
            </div>

            <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={supported ? 'Or type to Nora…' : 'Type to Nora…'}
                className="field h-11 flex-1 px-3.5 text-sm text-snoozely-text placeholder:text-snoozely-muted/70 focus:outline-none"
                aria-label="Message Nora"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="btn-liquid grid h-11 w-11 place-items-center rounded-xl disabled:opacity-40"
                aria-label="Send message"
              >
                <ArrowUp className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </form>

            <p className="mt-2 text-[11px] leading-relaxed text-snoozely-muted">
              {supported
                ? 'Say “Hey Nora” any time · “I drank a glass of water” · “How did I sleep this week?”'
                : 'Wake-word listening needs Chrome or Safari. Typing works everywhere.'}
            </p>

            {messages.length > 0 && (
              <button type="button" onClick={clear} className="mt-1 self-start text-[11px] font-medium text-snoozely-muted transition-colors hover:text-snoozely-text">
                Clear conversation
              </button>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleOrb}
        whileTap={{ scale: 0.93 }}
        aria-label={enabled ? 'Nora voice assistant' : 'Wake Nora voice assistant'}
        className={`glass-elevated fixed bottom-[6.75rem] right-[max(1rem,calc(50%-15.25rem))] z-40 grid h-14 w-14 place-items-center rounded-full ${
          listening ? 'ring-2 ring-indigo-400/50' : ''
        }`}
      >
        {listening && (
          <motion.span
            className="absolute inset-0 rounded-full bg-indigo-500/25"
            animate={{ scale: [1, 1.45], opacity: [0.5, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <span className="relative text-indigo-400">
          {mode === 'thinking' ? (
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.8} />
          ) : mode === 'speaking' ? (
            <Volume2 className="h-5 w-5" strokeWidth={1.7} />
          ) : (
            <Mic className="h-5 w-5" strokeWidth={1.7} />
          )}
        </span>
        <span className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${enabled ? 'bg-indigo-400' : 'bg-snoozely-muted/50'}`} />
      </motion.button>
    </>
  );
}
