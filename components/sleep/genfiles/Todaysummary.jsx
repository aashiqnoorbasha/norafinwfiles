import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Moon, Sun, Star } from 'lucide-react';

export default function TodaySummary({ todayLog, yesterday }) {
  if (!todayLog && !yesterday) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        className="glass rounded-2xl p-6 border border-snoozely-border/40"
      >
        <div className="text-center py-8">
          <Moon className="w-10 h-10 text-snoozely-muted mx-auto mb-4" strokeWidth={1} />
          <p className="text-snoozely-muted text-sm">No sleep logged yet</p>
          <p className="text-snoozely-muted text-xs mt-1 opacity-60">Tap + to add your first entry</p>
        </div>
      </motion.div>
    );
  }

  const log = todayLog || yesterday;
  const isYesterday = !todayLog && yesterday;

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const getQualityLabel = (quality) => {
    const labels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];
    return labels[quality] || '';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className="glass rounded-2xl p-6 border border-snoozely-border/40"
    >
      {isYesterday && (
        <div className="text-xs text-snoozely-muted mb-4 text-center">Last night's sleep</div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10">
            <Moon className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-snoozely-muted text-xs">Bedtime</p>
            <p className="text-snoozely-text text-lg font-light">{formatTime(log.bedtime)}</p>
          </div>
        </div>

        <div className="h-px flex-1 mx-4 bg-gradient-to-r from-indigo-500/20 via-snoozely-border to-amber-500/20" />

        <div className="flex items-center gap-3">
          <div>
            <p className="text-snoozely-muted text-xs text-right">Wake up</p>
            <p className="text-snoozely-text text-lg font-light">{formatTime(log.wake_time)}</p>
          </div>
          <div className="p-2 rounded-xl bg-amber-500/10">
            <Sun className="w-5 h-5 text-amber-400" strokeWidth={1.5} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-8">
        <div className="text-center">
          <p className="text-4xl font-extralight text-snoozely-text mb-1 tabular-nums">
            {log.duration_hours?.toFixed(1)}
            <span className="text-lg text-snoozely-muted ml-1">hrs</span>
          </p>
          <p className="text-snoozely-muted text-xs">Duration</p>
        </div>

        <div className="w-px h-12 bg-snoozely-border/50" />

        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 transition-all ${
                  star <= log.quality
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-snoozely-border'
                }`}
                strokeWidth={1.5}
              />
            ))}
          </div>
          <p className="text-snoozely-muted text-xs">{getQualityLabel(log.quality)}</p>
        </div>
      </div>
    </motion.div>
  );
}
