import React from 'react';
import { motion } from 'framer-motion';

export default function InsightCard({ sleepLogs }) {
  const getInsight = () => {
    if (!sleepLogs || sleepLogs.length === 0) {
      return {
        emoji: '🌙',
        title: 'Sleep Insight',
        message: 'Log your first sleep tonight to unlock personalized insights.',
        accent: 'indigo'
      };
    }

    const sorted = [...sleepLogs].sort((a, b) => b.date.localeCompare(a.date));
    const latest = sorted[0];
    const previous = sorted[1];

    if (previous) {
      const latestBedtime = latest.bedtime.split(':').map(Number);
      const prevBedtime = previous.bedtime.split(':').map(Number);
      const latestMins = latestBedtime[0] * 60 + latestBedtime[1];
      const prevMins = prevBedtime[0] * 60 + prevBedtime[1];
      const diff = latestMins - prevMins;

      if (diff < -10) {
        const earlierMins = Math.abs(Math.round(diff));
        return {
          emoji: '💜',
          title: 'Sleep Insight',
          message: `You fell asleep ${earlierMins} minutes earlier than yesterday. Maintaining this schedule for another 4 nights could improve your sleep consistency by approximately 12%.`,
          accent: 'emerald'
        };
      }
      if (diff > 20) {
        const laterMins = Math.round(diff);
        return {
          emoji: '⏰',
          title: 'Sleep Insight',
          message: `You went to bed ${laterMins} minutes later than yesterday. Try winding down 30 minutes earlier tonight to get back on track.`,
          accent: 'amber'
        };
      }
    }

    const last7 = sorted.slice(0, 7);
    const avgDuration = last7.reduce((s, l) => s + (l.duration_hours || 0), 0) / last7.length;
    const avgQuality = last7.reduce((s, l) => s + (l.quality || 0), 0) / last7.length;

    if (avgDuration < 6.5) {
      const deficit = Math.round((7 - avgDuration) * 60);
      return {
        emoji: '😴',
        title: 'Sleep Insight',
        message: `You're averaging ${avgDuration.toFixed(1)}h of sleep. Adding ${deficit} more minutes per night could help you reach the recommended 7–9 hours.`,
        accent: 'amber'
      };
    }

    if (avgDuration >= 7 && avgDuration <= 9 && avgQuality >= 3.5) {
      return {
        emoji: '✨',
        title: 'Sleep Insight',
        message: `Your sleep is looking great — averaging ${avgDuration.toFixed(1)}h with solid quality. Keep this rhythm going.`,
        accent: 'emerald'
      };
    }

    if (avgQuality < 3) {
      return {
        emoji: '💙',
        title: 'Sleep Insight',
        message: 'Your sleep quality could use a boost. Try limiting caffeine after 2pm and reducing screen time before bed.',
        accent: 'amber'
      };
    }

    return {
      emoji: '💜',
      title: 'Sleep Insight',
      message: 'Your sleep patterns look balanced. Consistency is key — try to maintain your current schedule this week.',
      accent: 'indigo'
    };
  };

  const insight = getInsight();

  const accentClasses = {
    indigo: 'border-indigo-500/15',
    amber: 'border-amber-500/15',
    emerald: 'border-emerald-500/15'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 26, delay: 0.2 }}
      className={`rounded-3xl p-6 bg-snoozely-card card-shadow border hidden ${accentClasses[insight.accent]}`}>
      
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{insight.emoji}</span>
        <h4 className="text-snoozely-text font-semibold text-sm tracking-wide">{insight.title}</h4>
      </div>
      <p className="text-snoozely-muted text-sm leading-relaxed">{insight.message}</p>
    </motion.div>);

}
