import React from 'react';
import { formatMinutes, lastSevenDays, weeklyMomentCounts } from '@/lib/recovery';

export default function RecoveryInsights({ naps = [], sessions = [], breaks = [] }) {
  const days = lastSevenDays();
  const week = weeklyMomentCounts({ naps, sessions, breaks }, days);
  const weekTotal = week.reduce((sum, day) => sum + day.total, 0);

  const totals = {
    naps: week.reduce((sum, day) => sum + day.naps, 0),
    mindfulness: week.reduce((sum, day) => sum + day.sessions, 0),
    breaks: week.reduce((sum, day) => sum + day.breaks, 0),
  };

  const mindfulMinutes = sessions
    .filter((s) => days.some((day) => day.key === s.date))
    .reduce((sum, s) => sum + (Number(s.duration_minutes) || 0), 0);

  const mostLogged = [
    { label: 'Naps', count: totals.naps },
    { label: 'Mindfulness', count: totals.mindfulness },
    { label: 'Breaks', count: totals.breaks },
  ].sort((a, b) => b.count - a.count)[0];

  const max = Math.max(1, ...week.map((day) => day.total));

  return (
    <section className="glass rounded-3xl p-5">
      <h2 className="font-display text-[20px] font-medium leading-none text-snoozely-text">
        This week
      </h2>

      {weekTotal === 0 ? (
        <p className="mt-3 text-[13.5px] leading-relaxed text-snoozely-muted">
          No recovery moments recorded in the last seven days. Insights appear once you log
          something, so nothing here is estimated.
        </p>
      ) : (
        <>
          <p className="mt-2 text-[12.5px] text-snoozely-muted">
            {weekTotal} moment{weekTotal === 1 ? '' : 's'} across the last seven days.
          </p>

          <div className="mt-5 flex items-end justify-between gap-1.5" role="img" aria-label={`Recovery moments per day: ${week.map((d) => `${d.label} ${d.total}`).join(', ')}`}>
            {week.map((day) => {
              const height = day.total === 0 ? 3 : Math.max(10, Math.round((day.total / max) * 88));
              return (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[11px] tabular-nums text-snoozely-muted-soft">
                    {day.total > 0 ? day.total : ''}
                  </span>
                  <div className="flex h-24 w-full items-end justify-center">
                    <div
                      className={`w-full max-w-[26px] rounded-full ${
                        day.total === 0
                          ? 'border border-dashed border-snoozely-border bg-transparent'
                          : 'bg-forest'
                      }`}
                      style={{ height: `${height}px` }}
                    />
                  </div>
                  <span className="text-[10.5px] uppercase tracking-[0.08em] text-snoozely-muted-soft">
                    {day.initial}
                  </span>
                </div>
              );
            })}
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-snoozely-border/70 pt-4">
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.12em] text-snoozely-muted-soft">Mindfulness</dt>
              <dd className="mt-1 text-[15px] font-light tabular-nums text-snoozely-text">
                {mindfulMinutes > 0 ? formatMinutes(mindfulMinutes) : 'None'}
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.12em] text-snoozely-muted-soft">Naps</dt>
              <dd className="mt-1 text-[15px] font-light tabular-nums text-snoozely-text">
                {totals.naps || 'None'}
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] uppercase tracking-[0.12em] text-snoozely-muted-soft">Breaks</dt>
              <dd className="mt-1 text-[15px] font-light tabular-nums text-snoozely-text">
                {totals.breaks || 'None'}
              </dd>
            </div>
          </dl>

          {mostLogged.count > 0 && (
            <p className="mt-4 text-[12px] text-snoozely-muted">
              Most logged this week: <span className="font-medium text-snoozely-text">{mostLogged.label}</span>
            </p>
          )}
        </>
      )}
    </section>
  );
}
