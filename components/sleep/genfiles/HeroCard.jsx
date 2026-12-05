import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Moon, Sunrise } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';

export default function HeroCard({ log, previousLog, greeting, userName, showingYesterday }) {
  const formatDuration = (hours) => {
    if (hours == null) return '—';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const calculateScore = (log) => {
    if (!log) return 0;
    const duration = log.duration_hours || 0;
    const quality = log.quality || 0;
    let durScore;
    if (duration >= 7 && duration <= 9) durScore = 1;
    else if (duration < 7) durScore = Math.max(0, duration / 7);
    else durScore = Math.max(0, 1 - (duration - 9) / 4);
    return Math.round((durScore * 0.6 + (quality / 5) * 0.4) * 100);
  };

  const getScoreInfo = (score) => {
    if (score >= 85) return { label: 'Excellent', color: 'text-forest' };
    if (score >= 70) return { label: 'Good', color: 'text-forest' };
    if (score >= 50) return { label: 'Fair', color: 'text-amber-400' };
    return { label: 'Needs improvement', color: 'text-red-400' };
  };

  const formatTime = (time) => {
    if (!time) return '—';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const score = calculateScore(log);
  const scoreInfo = getScoreInfo(score);

  const diffMinutes = previousLog
    ? Math.round((log.duration_hours - previousLog.duration_hours) * 60)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 28 }}
      className="relative overflow-hidden rounded-3xl border border-snoozely-border bg-ivory p-7"
    >
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full"
        style={{ background: 'radial-gradient(closest-side, hsl(var(--sage) / 0.4), transparent)' }}
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{greeting}{userName ? `, ${userName}` : ''}</p>
            {showingYesterday && (
              <p className="mt-1.5 text-xs text-snoozely-muted">Last night's sleep</p>
            )}
          </div>
          <span className="rounded-full border border-snoozely-border px-2.5 py-1 text-[11px] text-snoozely-muted">
            {scoreInfo.label}
          </span>
        </div>

        <div className="mt-7">
          <p className="text-[3rem] font-light leading-none tracking-[-0.02em] text-snoozely-text tabular-nums">
            {formatDuration(log.duration_hours)}
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-snoozely-muted-soft">
            Sleep duration
          </p>
        </div>

        <div className="my-6 h-px bg-snoozely-border" />

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-snoozely-muted-soft">Sleep score</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <AnimatedNumber
                value={score}
                className={`text-[1.75rem] font-medium tabular-nums ${scoreInfo.color}`}
              />
              <span className="text-xs text-snoozely-muted">of 100</span>
            </div>
          </div>

          {diffMinutes !== null && diffMinutes !== 0 && (
            <div className="flex items-center gap-1.5 pb-1">
              {diffMinutes > 0 ? (
                <ArrowUp className="h-3.5 w-3.5 text-forest" strokeWidth={2} />
              ) : (
                <ArrowDown className="h-3.5 w-3.5 text-amber-400" strokeWidth={2} />
              )}
              <p className="text-xs text-snoozely-muted">
                <span className={`font-medium ${diffMinutes > 0 ? 'text-forest' : 'text-amber-400'}`}>
                  {diffMinutes > 0 ? `+${diffMinutes}` : diffMinutes} min
                </span>{' '}
                vs yesterday
              </p>
            </div>
          )}
        </div>

        <div className="mt-7 flex items-center gap-3">
          <Moon className="h-4 w-4 shrink-0 text-olive" strokeWidth={1.6} />
          <span className="text-sm text-snoozely-text tabular-nums">{formatTime(log.bedtime)}</span>
          <div className="h-px flex-1 bg-gradient-to-r from-sage/70 via-snoozely-border to-sage/70" />
          <span className="text-sm text-snoozely-text tabular-nums">{formatTime(log.wake_time)}</span>
          <Sunrise className="h-4 w-4 shrink-0 text-olive" strokeWidth={1.6} />
        </div>
      </div>
    </motion.div>
  );
}
