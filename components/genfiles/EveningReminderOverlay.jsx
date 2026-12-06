import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format12 } from '@/lib/sleepTime';

export default function EveningReminderOverlay({ reminder, onDismiss, onSnooze }) {
  return (
    <AnimatePresence>
      {reminder && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[60] flex items-center justify-center px-6"
          style={{ background: 'rgb(2 6 23 / 0.5)', backdropFilter: 'blur(22px) saturate(130%)', WebkitBackdropFilter: 'blur(22px) saturate(130%)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            className="glass-modal w-full max-w-sm rounded-3xl p-8 text-center"
          >
            <div className="mx-auto mb-6 p-4 rounded-full bg-indigo-500/10">
              <Moon className="w-8 h-8 text-indigo-400" strokeWidth={1.5} />
            </div>

            <h2 className="text-snoozely-text text-xl font-light mb-2">Time to wind down</h2>
            <p className="text-snoozely-muted text-sm font-light leading-relaxed mb-1">
              Your target bedtime is {format12(reminder.bedtime)}.
            </p>
            <p className="text-snoozely-muted/80 text-xs font-light leading-relaxed mb-8">
              Dim the lights, set aside screens, and ease into your evening.
            </p>

            <div className="flex flex-col gap-3">
              <Link
                to={createPageUrl('LogSleep')}
                onClick={onDismiss}
                className="btn-liquid w-full py-4 rounded-2xl text-sm font-light"
              >
                Prepare for sleep
              </Link>
              <button
                type="button"
                onClick={onSnooze}
                className="btn-glass w-full py-3 rounded-2xl text-sm font-light"
              >
                Snooze 15 min
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="w-full py-3 rounded-2xl text-snoozely-muted text-sm font-light hover:text-snoozely-text transition-colors"
              >
                Not yet
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
