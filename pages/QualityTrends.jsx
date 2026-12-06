import React from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/lib/ThemeContext';
import { format, startOfWeek, endOfWeek, subWeeks } from 'date-fns';
import { Loader2, TrendingUp, TrendingDown, Sparkles, Star, Award } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import ScreenHeader from '@/components/ScreenHeader';
import GlassChartTooltip from '@/components/charts/GlassChartTooltip';
import PullToRefresh from '@/components/PullToRefresh';
import { getChartTheme } from '@/lib/chartTheme';

const qualityLabel = (avg) => {
  if (avg >= 4.5) return 'Excellent';
  if (avg >= 3.5) return 'Great';
  if (avg >= 2.5) return 'Good';
  if (avg >= 1.5) return 'Fair';
  return 'Poor';
};

const qualityColor = (avg) => {
  if (avg >= 4) return { star: 'text-emerald-400', bar: 'bg-emerald-400' };
  if (avg >= 3) return { star: 'text-indigo-400', bar: 'bg-indigo-400' };
  if (avg >= 2) return { star: 'text-amber-400', bar: 'bg-amber-400' };
  return { star: 'text-red-400', bar: 'bg-red-400' };
};

const stdDev = (values) => {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length);
};

export default function QualityTrends() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';

  const { data: sleepLogs = [], isLoading } = useQuery({
    queryKey: ['sleepLogs'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.SleepLog.filter({ created_by: user.email }, '-date', 60);
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  const now = new Date();
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const weekStart = startOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
    const startStr = format(weekStart, 'yyyy-MM-dd');
    const endStr = format(weekEnd, 'yyyy-MM-dd');
    const weekLogs = sleepLogs.filter(l => l.date >= startStr && l.date <= endStr);
    const qualities = weekLogs.map(l => l.quality || 0);
    const avgQuality = qualities.length ? qualities.reduce((a, b) => a + b, 0) / qualities.length : 0;

    return {
      label: i === 0 ? 'This Week' : i === 1 ? 'Last Week' : `${i} weeks ago`,
      shortLabel: i === 0 ? 'This' : i === 1 ? 'Last' : `-${i}w`,
      dateRange: `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d')}`,
      count: weekLogs.length,
      avgQuality,
    };
  }).reverse();

  const hasData = weeks.some(w => w.count > 0);

  if (!hasData) {
    return (
      <div className="space-y-6 animate-fade-in">
        <ScreenHeader eyebrow="Analysis" title="Quality Trends" subtitle="Sleep quality over time" />
        <div className="text-center py-12">
          <Sparkles className="w-12 h-12 text-snoozely-muted/50 mx-auto mb-4" strokeWidth={1} />
          <p className="text-snoozely-muted">No data yet</p>
          <p className="text-snoozely-muted/60 text-sm mt-1">Log sleep to see your quality trends</p>
        </div>
      </div>
    );
  }

  weeks.forEach((week, i) => {
    week.trend = i > 0 && weeks[i - 1].count > 0 && week.count > 0
      ? week.avgQuality - weeks[i - 1].avgQuality
      : null;
  });

  const weeksWithData = weeks.filter(w => w.count > 0);
  const thisWeek = weeks[5];

  const improvements = weeksWithData
    .filter(w => w.trend != null && w.trend > 0)
    .sort((a, b) => b.trend - a.trend);
  const biggestImprovement = improvements[0] || null;

  const weeklyAvgs = weeksWithData.map(w => w.avgQuality);
  const consistencyScore = Math.max(0, Math.min(100, Math.round(100 - stdDev(weeklyAvgs) * 25)));

  const chartTheme = getChartTheme(isDark);
  const textColor = chartTheme.text;
  const gridColor = chartTheme.grid;
  const emeraldColor = chartTheme.emerald;

  const chartData = weeks.map(w => ({
    label: w.shortLabel,
    quality: w.count > 0 ? parseFloat(w.avgQuality.toFixed(2)) : null,
  }));

  return (
    <PullToRefresh onRefresh={() => queryClient.invalidateQueries({ queryKey: ['sleepLogs'] })}>
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Analysis" title="Quality Trends" subtitle="Sleep quality over time" />

      {thisWeek.count > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="glass-secondary rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
              <p className="text-snoozely-muted text-xs">This Week</p>
            </div>
            <p className="text-2xl font-extralight text-snoozely-text">{thisWeek.avgQuality.toFixed(1)}<span className="text-sm text-snoozely-muted ml-1">/5</span></p>
            <p className="text-snoozely-muted text-xs mt-1">{qualityLabel(thisWeek.avgQuality)}</p>
            {thisWeek.trend != null && (
              <div className={`flex items-center gap-1 mt-1 text-xs ${thisWeek.trend > 0 ? 'text-emerald-400' : thisWeek.trend < 0 ? 'text-amber-400' : 'text-snoozely-muted'}`}>
                {thisWeek.trend > 0 ? <TrendingUp className="w-3 h-3" /> : thisWeek.trend < 0 ? <TrendingDown className="w-3 h-3" /> : null}
                {thisWeek.trend > 0 ? `+${thisWeek.trend.toFixed(1)} vs last week` : thisWeek.trend < 0 ? `${thisWeek.trend.toFixed(1)} vs last week` : 'No change'}
              </div>
            )}
          </div>
          <div className="glass-secondary rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-emerald-400" strokeWidth={1.5} />
              <p className="text-snoozely-muted text-xs">Consistency</p>
            </div>
            <p className="text-2xl font-extralight text-snoozely-text">{consistencyScore}<span className="text-sm text-snoozely-muted ml-1">%</span></p>
            <p className="text-snoozely-muted text-xs mt-1">
              {consistencyScore >= 75 ? 'Stable quality' : consistencyScore >= 50 ? 'Some variation' : 'Highly variable'}
            </p>
          </div>
        </motion.div>
      )}

      {biggestImprovement && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.05 }}
          className="glass-secondary rounded-2xl p-5 border-emerald-500/25"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15">
              <Award className="w-5 h-5 text-emerald-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-emerald-400 text-xs font-medium tracking-wide">BIGGEST IMPROVEMENT</p>
              <p className="text-snoozely-text font-light text-sm mt-0.5">
                {biggestImprovement.label} · <span className="text-emerald-400">+{biggestImprovement.trend.toFixed(1)} quality points</span>
              </p>
              <p className="text-snoozely-muted text-xs">{biggestImprovement.dateRange}</p>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.1 }}
        className="glass-elevated rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-snoozely-muted text-[11px] font-semibold tracking-wider uppercase">Quality Progression</h3>
          <p className="text-snoozely-muted text-[10px]">6 weeks</p>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -28 }}>
            <defs>
              <linearGradient id="qualityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={emeraldColor} stopOpacity={0.35} />
                <stop offset="100%" stopColor={emeraldColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 6" stroke={gridColor} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 5]} tick={{ fontSize: 10, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ stroke: chartTheme.cursorStroke, strokeWidth: 1, strokeDasharray: '3 4' }}
              content={
                <GlassChartTooltip
                  valueFormatter={(v) => v != null ? `${v}/5 · ${qualityLabel(v)}` : 'No data'}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="quality"
              name="Quality"
              stroke={emeraldColor}
              strokeWidth={2.25}
              fill="url(#qualityGrad)"
              dot={false}
              activeDot={{ r: 4.5, strokeWidth: 2, stroke: isDark ? '#131a16' : '#fcfbf7' }}
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {weeks.map((week, i) => {
        if (week.count === 0) {
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.15 + i * 0.06 }}
              className="glass-secondary rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-snoozely-text font-medium text-sm">{week.label}</p>
                  <p className="text-snoozely-muted text-xs">{week.dateRange}</p>
                </div>
                <span className="text-snoozely-muted text-xs">No data</span>
              </div>
            </motion.div>
          );
        }

        const colors = qualityColor(week.avgQuality);
        const improved = week.trend != null && week.trend > 0;
        const declined = week.trend != null && week.trend < 0;
        const qualityPct = (week.avgQuality / 5) * 100;

        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.15 + i * 0.06 }}
            className={`glass-secondary rounded-2xl p-5 border ${improved ? 'border-emerald-500/25' : declined ? 'border-amber-500/20' : 'border-snoozely-border/40'}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-snoozely-text font-medium text-sm">{week.label}</p>
                <p className="text-snoozely-muted text-xs">{week.dateRange} · {week.count} {week.count === 1 ? 'night' : 'nights'}</p>
              </div>
              {week.trend != null ? (
                <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${
                  improved ? 'bg-emerald-500/15 text-emerald-400' : declined ? 'bg-amber-500/15 text-amber-400' : 'bg-snoozely-border/30 text-snoozely-muted'
                }`}>
                  {improved ? <TrendingUp className="w-3 h-3" /> : declined ? <TrendingDown className="w-3 h-3" /> : null}
                  {improved ? `+${week.trend.toFixed(1)}` : declined ? week.trend.toFixed(1) : '—'}
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${star <= Math.round(week.avgQuality) ? `${colors.star} fill-current` : 'text-snoozely-border'}`}
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span className="text-snoozely-text text-sm font-light">{week.avgQuality.toFixed(1)} <span className="text-snoozely-muted text-xs">{qualityLabel(week.avgQuality)}</span></span>
            </div>

            <div className="mt-3 h-1.5 rounded-full bg-snoozely-border/40 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${qualityPct}%` }}
                transition={{ type: 'spring', stiffness: 180, damping: 26, delay: 0.25 + i * 0.06 }}
                className={`h-full rounded-full ${colors.bar} shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]`}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
    </PullToRefresh>
  );
}
