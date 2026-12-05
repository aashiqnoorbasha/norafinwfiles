import React from 'react';
import { motion } from 'framer-motion';
import { format, parseISO, subDays } from 'date-fns';

export default function SleepChart({ sleepLogs, selectedDate, onSelectDate }) {
  const today = new Date();
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i);
    return format(date, 'yyyy-MM-dd');
  });

  const chartData = last7Days.map(date => {
    const log = sleepLogs.find(l => l.date === date);
    return {
      date,
      dayLabel: format(parseISO(date), 'EEE'),
      duration: log?.duration_hours || 0,
      quality: log?.quality || 0,
      hasData: !!log
    };
  });

  const maxDuration = 10;
  const loggedDays = chartData.filter(d => d.hasData);
  const avgDuration = loggedDays.length > 0
    ? loggedDays.reduce((sum, d) => sum + d.duration, 0) / loggedDays.length
    : 0;

  const chartHeight = 200;
  const getBarHeight = (duration) => {
    return duration > 0 ? Math.max(6, (duration / maxDuration) * chartHeight) : 4;
  };

  const targetTop = (9 / maxDuration) * chartHeight;
  const targetBottom = (7 / maxDuration) * chartHeight;
  const todayStr = format(today, 'yyyy-MM-dd');

  const getInsight = () => {
    if (avgDuration === 0 || loggedDays.length < 2) return null;
    const durations = loggedDays.map(d => d.duration);
    const mean = durations.reduce((a, b) => a + b, 0) / durations.length;
    const variance = durations.reduce((s, d) => s + Math.pow(d - mean, 2), 0) / durations.length;
    const stdDev = Math.sqrt(variance);

    if (stdDev < 0.5 && mean >= 6.5 && mean <= 9) return "You slept most consistently this week.";
    if (mean < 7) return "You're averaging below the recommended 7–9 hours.";
    if (mean > 9) return "You might be oversleeping slightly.";
    return "Your sleep duration looks healthy ✨";
  };

  const insight = getInsight();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 28, delay: 0.1 }}
      className="glass-elevated rounded-3xl p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-snoozely-muted text-[11px] font-semibold tracking-widest uppercase">Last 7 Days</h3>
        {avgDuration > 0 && (
          <div className="text-xs text-snoozely-muted">
            avg <span className="text-indigo-400 font-semibold tabular-nums">{avgDuration.toFixed(1)}h</span>
          </div>
        )}
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className="border-t border-snoozely-border/45" />
          ))}
        </div>

        <div
          className="absolute left-0 right-0 border-y border-emerald-500/[0.12] bg-emerald-500/[0.045] pointer-events-none rounded-lg"
          style={{ bottom: `${targetBottom}px`, height: `${targetTop - targetBottom}px` }}
        />

        <div className="relative flex items-end justify-between gap-2" style={{ height: `${chartHeight}px` }}>
          {chartData.map((day, index) => {
            const isSelected = selectedDate === day.date;
            const isToday = day.date === todayStr;
            const barHeight = getBarHeight(day.duration);

            return (
              <button
                key={day.date}
                onClick={() => onSelectDate?.(day.date)}
                aria-label={`${day.dayLabel}: ${day.hasData ? `${day.duration.toFixed(1)} hours` : 'no data'}`}
                className="flex-1 h-full flex flex-col items-center justify-end relative group focus-visible:outline-none"
              >
                {day.hasData && (
                  <span className={`absolute -top-1 text-[10px] font-semibold tabular-nums transition-all duration-200 z-10 ${
                    isSelected || isToday ? 'text-snoozely-text opacity-100' : 'opacity-0 group-hover:opacity-100 text-snoozely-muted'
                  }`}>
                    {day.duration.toFixed(1)}h
                  </span>
                )}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: barHeight }}
                  transition={{ type: 'spring', stiffness: 170, damping: 22, delay: 0.22 + index * 0.07 }}
                  whileHover={{ scale: 1.025 }}
                  className={`w-full max-w-[34px] rounded-[10px] transition-[filter,opacity] duration-200 ${
                    day.duration === 0
                      ? 'bg-snoozely-muted/15'
                      : isToday
                        ? 'bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-14px_rgba(99,102,241,0.9)]'
                        : isSelected
                          ? 'bg-gradient-to-t from-indigo-600/90 to-indigo-400/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
                          : day.duration < 6
                            ? 'bg-gradient-to-t from-amber-500/45 to-amber-300/35 ring-1 ring-inset ring-amber-300/20'
                            : day.duration > 9
                              ? 'bg-gradient-to-t from-emerald-600/45 to-emerald-300/35 ring-1 ring-inset ring-emerald-300/20'
                              : 'bg-gradient-to-t from-indigo-500/35 to-indigo-400/25 ring-1 ring-inset ring-indigo-300/15'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        {chartData.map(day => {
          const isSelected = selectedDate === day.date;
          const isToday = day.date === todayStr;
          return (
            <span key={day.date} className={`flex-1 text-center text-[10px] font-medium transition-colors duration-200 ${
              isSelected ? 'text-indigo-400' : isToday ? 'text-snoozely-text' : 'text-snoozely-muted'
            }`}>
              {day.dayLabel}
            </span>
          );
        })}
      </div>

      {insight && (
        <div className="mt-5 pt-5 border-t border-snoozely-border/50">
          <p className="text-snoozely-muted text-sm text-center leading-relaxed">
            {insight}
          </p>
        </div>
      )}
    </motion.div>
  );
}
