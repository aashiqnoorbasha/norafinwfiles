import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Droplets, X } from 'lucide-react';
import { WATER_GOAL_EVENT, formatWater } from '@/lib/water';

/**
 * Glass notification that appears the moment a logged drink takes the day
 * past the water goal. Listens for the event Nora fires when logging water,
 * so it shows on any screen without extra plumbing.
 */
export default function WaterGoalNotice() {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const onGoal = (event) => setNotice(event.detail);
    window.addEventListener(WATER_GOAL_EVENT, onGoal);
    return () => window.removeEventListener(WATER_GOAL_EVENT, onGoal);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 7000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          initial={{ opacity: 0, y: -18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          role="status"
          aria-live="polite"
          className="glass-elevated fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[60] mx-auto max-w-md rounded-2xl p-4"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-sky-500/15 text-sky-400">
              <Droplets className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-snoozely-text">Daily water goal reached</p>
              <p className="mt-0.5 text-[13px] font-light leading-relaxed text-snoozely-muted">
                You drank {formatWater(notice.total)} today, past your {formatWater(notice.goal)} goal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss water notification"
              className="icon-btn flex-none"
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
