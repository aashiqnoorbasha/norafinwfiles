import React from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/lib/ThemeContext';
import { format, startOfWeek, endOfWeek, subWeeks } from 'date-fns';
import { Loader2, TrendingUp, TrendingDown, Moon, Sun, Clock, Calendar } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import ScreenHeader from '@/components/ScreenHeader';
import GlassChartTooltip from '@/components/charts/GlassChartTooltip';
import PullToRefresh from '@/components/PullToRefresh';
import { getChartTheme } from '@/lib/chartTheme';

const timeToMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const stdDev = (values) => {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length);
};

const minutesToTime = (mins) => {
  if (mins == null) return '—';
  const totalMins = Math.round(mins);
  const h = Math.floor(totalMins / 60) % 24;
  const m = totalMins % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${ampm}`;
};

const consistencyScore = (variance) =>
  variance == null ? null : Math.max(0, Math.min(100, Math.round(100 - variance / 1.5)));

const scoreColor = (score) => {
  if (score == null) return { text: 'text-snoozely-muted', bg: 'bg-snoozely-border/30', bar: 'bg-snoozely-muted' };
  if (score >= 75) return { text: 'text-emerald-400', bg: 'bg-emerald-500/15', bar: 'bg-emerald-400' };
  if (score >= 50) return { text: 'text-amber-400', bg: 'bg-amber-500/15', bar: 'bg-amber-400' };
  return { text: 'text-red-400', bg: 'bg-red-500/15', bar: 'bg-red-400' };
};

export default function Consistency() {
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
  const weeks = Array.from({ length: 4 }, (_, i) => {
    const weekStart = startOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
    const startStr = format(weekStart, 'yyyy-MM-dd');
    const endStr = format(weekEnd, 'yyyy-MM-dd');
    const weekLogs = sleepLogs.filter(l => l.date >= startStr && l.date <= endStr);

    const bedtimes = weekLogs.map(l => timeToMinutes(l.bedtime));
    const wakeTimes = weekLogs.map(l => timeToMinutes(l.wake_time));
    const durations = weekLogs.map(l => l.duration_hours || 0);

    return {
      label: i === 0 ? 'This Week' : i === 1 ? 'Last Week' : `${i} weeks ago`,
      shortLabel: i === 0 ? 'This' : i === 1 ? 'Last' : `${i}wk`,
      dateRange: `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d')}`,
      count: weekLogs.length,
      bedtimeVariance: weekLogs.length ? stdDev(bedtimes) : null,
      wakeVariance: weekLogs.length ? stdDev(wakeTimes) : null,
      avgBedtime: bedtimes.length ? bedtimes.reduce((a, b) => a + b, 0) / bedtimes.length : null,
      avgWake: wakeTimes.length ? wakeTimes.reduce((a, b) => a + b, 0) / wakeTimes.length : null,
      avgDuration: durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
    };
  }).reverse();

  const hasData = weeks.some(w => w.count > 0);

  if (!hasData) {
    return (
      <div className="space-y-6 animate-fade-in">
        <ScreenHeader eyebrow="Analysis" title="Consistency" subtitle="Week-over-week comparison" />
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-snoozely-muted/50 mx-auto mb-4" strokeWidth={1} />
          <p className="text-snoozely-muted">No data yet</p>
          <p className="text-snoozely-muted/60 text-sm mt-1">Log sleep for at least a week to see consistency trends</p>
        </div>
      </div>
    );
  }

  const thisWeek = weeks[3];
  const lastWeek = weeks[2];
  const bedtimeTrend = (thisWeek.bedtimeVariance != null && lastWeek.bedtimeVariance != null)
    ? thisWeek.bedtimeVariance - lastWeek.bedtimeVariance : null;
  const wakeTrend = (thisWeek.wakeVariance != null && lastWeek.wakeVariance != null)
    ? thisWeek.wakeVariance - lastWeek.wakeVariance : null;

  const chartTheme = getChartTheme(isDark);
  const textColor = chartTheme.text;
  const gridColor = chartTheme.grid;
  const indigoColor = chartTheme.indigo;
  const amberColor = chartTheme.amber;

  const varianceChartData = weeks.map(w => ({
    label: w.shortLabel,
    Bedtime: w.bedtimeVariance != null ? Math.round(w.bedtimeVariance) : null,
    'Wake Time': w.wakeVariance != null ? Math.round(w.wakeVariance) : null,
  }));

  const StatCard = ({ label, score, variance, trend, icon: Icon }) => {
    const colors = scoreColor(score);
    const improved = trend != null && trend < 0;
    const worsened = trend != null && trend > 0;
    return (
      <div className="glass-secondary rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className={`p-1.5 rounded-lg ${colors.bg}`}>
            <Icon className={`w-4 h-4 ${colors.text}`} strokeWidth={1.5} />
          </div>
          <p className="text-snoozely-muted text-xs">{label}</p>
        </div>
        <p className={`text-2xl font-extralight ${colors.text}`}>{score}%</p>
        <p className="text-snoozely-muted text-xs mt-1">±{Math.round(variance)} min variation</p>
        {trend != null && (
          <div className={`flex items-center gap-1 mt-1 text-xs ${improved ? 'text-emerald-400' : worsened ? 'text-amber-400' : 'text-snoozely-muted'}`}>
            {improved ? <TrendingUp className="w-3 h-3" /> : worsened ? <TrendingDown className="w-3 h-3" /> : null}
            {improved ? `${Math.abs(Math.round(trend))} min better` : worsened ? `${Math.abs(Math.round(trend))} min worse` : 'No change'}
          </div>
        )}
      </div>
    );
  };

  return (
    <PullToRefresh onRefresh={() => queryClient.invalidateQueries({ queryKey: ['sleepLogs'] })}>
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Analysis" title="Consistency" subtitle="Week-over-week comparison" />

      {thisWeek.bedtimeVariance != null && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="grid grid-cols-2 gap-3"
        >
          <StatCard label="Bedtime" score={consistencyScore(thisWeek.bedtimeVariance)} variance={thisWeek.bedtimeVariance} trend={bedtimeTrend} icon={Moon} />
          <StatCard label="Wake Time" score={consistencyScore(thisWeek.wakeVariance)} variance={thisWeek.wakeVariance} trend={wakeTrend} icon={Sun} />
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.1 }}
        className="glass-elevated rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-snoozely-muted text-[11px] font-semibold tracking-wider uppercase">Variance Comparison</h3>
          <p className="text-snoozely-muted text-[10px]">Lower is better</p>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={varianceChartData} margin={{ top: 0, right: 0, bottom: 0, left: -28 }}>
            <CartesianGrid strokeDasharray="2 6" stroke={gridColor} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} unit="m" />
            <Tooltip
              cursor={{ fill: chartTheme.cursorFill }}
              content={<GlassChartTooltip valueFormatter={(v) => v != null ? `${v} min` : 'No data'} />}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, paddingTop: 10 }}
              iconType="circle"
              iconSize={7}
              formatter={(value) => <span className="text-snoozely-muted">{value}</span>}
            />
            <Bar dataKey="Bedtime" name="Bedtime" fill={indigoColor} radius={[6, 6, 2, 2]} maxBarSize={24} />
            <Bar dataKey="Wake Time" name="Wake Time" fill={amberColor} radius={[6, 6, 2, 2]} maxBarSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {weeks.map((week, i) => {
        const score = consistencyScore(week.bedtimeVariance);
        const colors = scoreColor(score);
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.15 + i * 0.08 }}
            className="glass-secondary rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-snoozely-text font-medium text-sm">{week.label}</p>
                <p className="text-snoozely-muted text-xs">{week.dateRange}</p>
              </div>
              {score != null ? (
                <div className={`px-3 py-1.5 rounded-xl ${colors.bg}`}>
                  <span className={`text-sm font-semibold ${colors.text}`}>{score}%</span>
                </div>
              ) : (
                <span className="text-snoozely-muted text-xs">No data</span>
              )}
            </div>

            {week.count > 0 ? (
              <>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="text-center">
                    <Moon className="w-4 h-4 text-indigo-400 mx-auto mb-1" strokeWidth={1.5} />
                    <p className="text-snoozely-text text-sm font-light">{minutesToTime(week.avgBedtime)}</p>
                    <p className="text-snoozely-muted text-[10px]">Bedtime</p>
                  </div>
                  <div className="text-center">
                    <Sun className="w-4 h-4 text-amber-400 mx-auto mb-1" strokeWidth={1.5} />
                    <p className="text-snoozely-text text-sm font-light">{minutesToTime(week.avgWake)}</p>
                    <p className="text-snoozely-muted text-[10px]">Wake</p>
                  </div>
                  <div className="text-center">
                    <Clock className="w-4 h-4 text-emerald-400 mx-auto mb-1" strokeWidth={1.5} />
                    <p className="text-snoozely-text text-sm font-light tabular-nums">{week.avgDuration.toFixed(1)}h</p>
                    <p className="text-snoozely-muted text-[10px]">Duration</p>
                  </div>
                </div>

                {score != null && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-snoozely-muted text-[10px]">Consistency</span>
                      <span className="text-snoozely-muted text-[10px]">
                        ±{Math.round(week.bedtimeVariance)}m bed · ±{Math.round(week.wakeVariance)}m wake
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-snoozely-border/40 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ type: 'spring', stiffness: 180, damping: 26, delay: 0.3 + i * 0.08 }}
                        className={`h-full rounded-full ${colors.bar} shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]`}
                      />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-snoozely-muted/60 text-xs text-center py-2">No sleep logged this week</p>
            )}
          </motion.div>
        );
      })}
    </div>
    </PullToRefresh>
  );
}
