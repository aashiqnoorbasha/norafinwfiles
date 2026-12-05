import React from 'react';
import { Mic, Loader2, PenLine } from 'lucide-react';
import { motion } from 'framer-motion';

export default function VoiceLogHero({ status, onSpeak, onStop, onManual, error }) {
  const listening = status === 'listening';
  const parsing = status === 'parsing';

  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[72vh] px-2">
      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="text-snoozely-text font-light text-3xl tracking-tight"
      >
        How did you sleep?
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
        className="my-12"
      >
        <button
          type="button"
          onClick={listening ? onStop : onSpeak}
          disabled={parsing}
          className="relative w-32 h-32 rounded-full flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
        >
          <span className="absolute inset-0 rounded-full bg-indigo-500/15 blur-2xl" />
          {listening && (
            <>
              <motion.span
                className="absolute inset-0 rounded-full border border-indigo-400/30"
                animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0.15, 0.5] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.span
                className="absolute inset-0 rounded-full border border-indigo-400/20"
                animate={{ scale: [1, 1.3, 1], opacity: [0.35, 0, 0.35] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              />
            </>
          )}
          <motion.span
            whileTap={{ scale: 0.95 }}
            className="glass-elevated relative w-full h-full rounded-full ring-1 ring-inset ring-indigo-400/25 flex items-center justify-center"
          >
            {parsing ? (
              <Loader2 className="w-9 h-9 text-indigo-300 animate-spin" strokeWidth={1.5} />
            ) : (
              <Mic className={`w-9 h-9 ${listening ? 'text-indigo-300' : 'text-indigo-400'}`} strokeWidth={1.5} />
            )}
          </motion.span>
        </button>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="text-snoozely-muted text-sm font-light"
      >
        {parsing ? 'Understanding…' : listening ? 'Listening… tap to stop' : 'Tap to speak'}
      </motion.p>

      <motion.button
        type="button"
        onClick={onManual}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="chip mt-10 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-light"
      >
        <PenLine className="w-4 h-4" strokeWidth={1.5} />
        Log Manually
      </motion.button>

      {error && <p className="mt-6 text-red-400/80 text-xs font-light">{error}</p>}
    </div>
  );
}
