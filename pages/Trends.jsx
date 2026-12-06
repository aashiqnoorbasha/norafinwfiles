import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/lib/ThemeContext';
import { format, parseISO, subDays, startOfMonth, eachDayOfInterval, isSameMonth } from 'date-fns';
import { Link } from 'react-router-dom';
import { Loader2, TrendingUp, TrendingDown, Minus, Check, Target, ArrowRight, Sparkles } from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Cell
} from 'recharts';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import GlassChartTooltip from '@/components/charts/GlassChartTooltip';
import PullToRefresh from '@/components/PullToRefresh';
import { getChartTheme } from '@/lib/chartTheme';

export default function Trends() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const { effectiveTheme } = useTheme();
  const isDark = effectiveTheme === 'dark';

  const { data: sleepLogs = [], isLoading } = useQuery({
    queryKey: ['sleepLogs'],
    queryFn: async () => base44.entities.SleepLog.list('-date', 90)
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  const now = new Date();
  const last30 = eachDayOfInterval({ start: subDays(now, 29), end: now });

  const chartData = last30.map(date => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const log = sleepLogs.find(l => l.date === dateStr);
    return {
      date: dateStr,
      label: format(date, 'd'),
      duration: log?.duration_hours || 0,
      quality: log?.quality || 0,
      hasData: !!log
    };
  }).filter(d => d.hasData);

  // Monthly stats
  const thisMonthLogs = sleepLogs.filter(l => isSameMonth(parseISO(l.date), now));
  const lastMonthDate = subDays(startOfMonth(now), 1);
  const lastMonthLogs = sleepLogs.filter(l => isSameMonth(parseISO(l.date), lastMonthDate));

  const avgDuration = (logs) => logs.length ? logs.reduce((s, l) => s + (l.duration_hours || 0), 0) / logs.length : 0;
  const avgQuality = (logs) => logs.length ? logs.reduce((s, l) => s + (l.quality || 0), 0) / logs.length : 0;

  const thisMonthDur = avgDuration(thisMonthLogs);
  const lastMonthDur = avgDuration(lastMonthLogs);
  const thisMonthQual = avgQuality(thisMonthLogs);
  const lastMonthQual = avgQuality(lastMonthLogs);

  const durTrend = lastMonthDur > 0 ? thisMonthDur - lastMonthDur : 0;
  const qualTrend = lastMonthQual > 0 ? thisMonthQual - lastMonthQual : 0;

  // Consistency (bedtime variance)
  const bedtimes = chartData.map(d => {
    const log = sleepLogs.find(l => l.date === d.date);
    if (!log) return null;
    const [h, m] = log.bedtime.split(':').map(Number);
    return h * 60 + m;
  }).filter(v => v !== null);

  const avgBedtime = bedtimes.length ? bedtimes.reduce((a, b) => a + b, 0) / bedtimes.length : 0;
  const bedtimeVariance = bedtimes.length
    ? Math.sqrt(bedtimes.reduce((s, v) => s + Math.pow(v - avgBedtime, 2), 0) / bedtimes.length)
    : 0;

  const chartTheme = getChartTheme(isDark);
  const textColor = chartTheme.text;
  const gridColor = chartTheme.grid;
  const indigoColor = chartTheme.indigo;
  const emeraldColor = chartTheme.emerald;

  const StatCard = ({ label, value, trend, suffix }) => (
    <div className="glass-secondary rounded-2xl p-4">
      <p className="text-snoozely-muted text-xs">{label}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <p className="text-2xl font-extralight text-snoozely-text">{value}</p>
        {suffix && <span className="text-snoozely-muted text-sm">{suffix}</span>}
      </div>
      {trend !== undefined && trend !== 0 && (
        <div className={`flex items-center gap-1 mt-1 text-xs ${trend > 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
          {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {Math.abs(trend).toFixed(1)}{suffix === 'h' ? 'h' : ''}
        </div>
      )}
      {trend === 0 && (
        <div className="flex items-center gap-1 mt-1 text-xs text-snoozely-muted">
          <Minus className="w-3 h-3" /> No change
        </div>
      )}
    </div>
  );

  return (
    <PullToRefresh onRefresh={() => queryClient.invalidateQueries({ queryKey: ['sleepLogs'] })}>
    <div className="space-y-6 animate-fade-in">
      <div className="pt-2">
        <p className="text-snoozely-muted text-sm tracking-wide">Insights</p>
        <h1 className="text-2xl font-extralight text-snoozely-text mt-1">Trends</h1>
      </div>

      {chartData.length === 0 ? (
        <div className="text-center py-12">
          <TrendingUp className="w-12 h-12 text-snoozely-muted/50 mx-auto mb-4" strokeWidth={1} />
          <p className="text-snoozely-muted">No data yet</p>
          <p className="text-snoozely-muted/60 text-sm mt-1">Log sleep to see your trends</p>
        </div>
      ) : (
        <>
          {/* Monthly comparison */}
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Avg Duration" value={thisMonthDur.toFixed(1)} suffix="h" trend={durTrend} />
            <StatCard label="Avg Quality" value={thisMonthQual.toFixed(1)} trend={qualTrend} />
          </div>

          {/* Duration Chart */}
          <div className="glass-elevated rounded-3xl p-5">
            <h3 className="text-snoozely-muted text-[11px] font-semibold tracking-widest uppercase mb-4">Sleep Duration · 30 Days</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -28 }}>
                <CartesianGrid strokeDasharray="2 6" stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} interval={4} />
                <YAxis domain={[0, 12]} tick={{ fontSize: 10, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: chartTheme.cursorFill }}
                  content={
                    <GlassChartTooltip
                      labelFormatter={(l) => {
                        const item = chartData.find(d => d.label === l);
                        return item ? format(parseISO(item.date), 'EEE, MMM d') : l;
                      }}
                      valueFormatter={(v) => `${v}h`}
                    />
                  }
                />
                <Bar dataKey="duration" name="Sleep" radius={[6, 6, 2, 2]} maxBarSize={16}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.duration < 6 ? chartTheme.amber : entry.duration > 9 ? chartTheme.emerald : indigoColor} fillOpacity={entry.duration < 6 ? 0.65 : 0.9} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quality Chart */}
          <div className="glass-elevated rounded-3xl p-5">
            <h3 className="text-snoozely-muted text-[11px] font-semibold tracking-widest uppercase mb-4">Sleep Quality · 30 Days</h3>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -28 }}>
                <CartesianGrid strokeDasharray="2 6" stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} interval={4} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 10, fill: textColor, fontWeight: 500 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ stroke: chartTheme.cursorStroke, strokeWidth: 1, strokeDasharray: '3 4' }}
                  content={
                    <GlassChartTooltip
                      labelFormatter={(l) => {
                        const item = chartData.find(d => d.label === l);
                        return item ? format(parseISO(item.date), 'EEE, MMM d') : l;
                      }}
                      valueFormatter={(v) => `${v}/5`}
                    />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="quality"
                  name="Quality"
                  stroke={emeraldColor}
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4.5, strokeWidth: 2, stroke: isDark ? '#131a16' : '#fcfbf7' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Consistency Card */}
          <div className="glass-secondary rounded-3xl p-5">
            <h3 className="text-snoozely-muted text-[11px] font-semibold tracking-widest uppercase mb-4">Schedule Consistency</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-extralight text-snoozely-text">
                  {bedtimeVariance < 30 ? 'Very Consistent' : bedtimeVariance < 60 ? 'Fairly Consistent' : bedtimeVariance < 90 ? 'Somewhat Variable' : 'Inconsistent'}
                </p>
                <p className="text-snoozely-muted text-xs mt-1">
                  ±{Math.round(bedtimeVariance)} min bedtime variation
                </p>
              </div>
              <div className={`p-3 rounded-2xl ${bedtimeVariance < 60 ? 'bg-emerald-500/10' : bedtimeVariance < 90 ? 'bg-amber-500/10' : 'bg-red-500/10'}`}>
                {bedtimeVariance < 60 ? (
                  <Check className="w-6 h-6 text-emerald-400" strokeWidth={1.5} />
                ) : bedtimeVariance < 90 ? (
                  <Minus className="w-6 h-6 text-amber-400" strokeWidth={1.5} />
                ) : (
                  <TrendingDown className="w-6 h-6 text-red-400" strokeWidth={1.5} />
                )}
              </div>
            </div>
          </div>

          <Link to="/quality-trends" className="glass-interactive rounded-2xl p-4 flex items-center gap-3 group">
            <div className="p-2 rounded-xl bg-emerald-500/10">
              <Sparkles className="w-5 h-5 text-emerald-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Quality Trends</p>
              <p className="text-snoozely-muted text-xs">Track sleep quality improvements over time</p>
            </div>
            <ArrowRight className="w-5 h-5 text-snoozely-muted group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" strokeWidth={1.5} />
          </Link>

          <Link to="/consistency" className="glass-interactive rounded-2xl p-4 flex items-center gap-3 group">
            <div className="p-2 rounded-xl bg-indigo-500/10">
              <Target className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <p className="text-snoozely-text font-light text-sm">Week-over-Week Consistency</p>
              <p className="text-snoozely-muted text-xs">Compare your sleep patterns across recent weeks</p>
            </div>
            <ArrowRight className="w-5 h-5 text-snoozely-muted group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" strokeWidth={1.5} />
          </Link>
        </>
      )}
    </div>
    </PullToRefresh>
  );
}
