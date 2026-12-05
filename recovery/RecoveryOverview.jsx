import React from 'react';
import { Coffee, Leaf, Wind } from 'lucide-react';
import { formatMinutes } from '@/lib/recovery';

export default function RecoveryOverview({ napMinutes = 0, mindfulnessMinutes = 0, breakCount = 0 }) {
  const metrics = [];
  if (napMinutes > 0) metrics.push({ key: 'naps', label: 'Napped', value: formatMinutes(napMinutes), Icon: Coffee });
  if (mindfulnessMinutes > 0) metrics.push({ key: 'mindfulness', label: 'Mindfulness', value: formatMinutes(mindfulnessMinutes), Icon: Wind });
  if (breakCount > 0) metrics.push({ key: 'breaks', label: 'Breaks', value: `${breakCount}`, Icon: Leaf });

  if (metrics.length === 0) {
    return (
      <section className="glass rounded-3xl px-5 py-5">
        <p className="eyebrow">Today</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-snoozely-muted">
          Nothing recorded yet. A nap, a few quiet minutes or a short break will appear here once
          you log it.
        </p>
      </section>
    );
  }

  return (
    <section className="glass rounded-3xl p-2">
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${metrics.length}, minmax(0, 1fr))` }}
      >
        {metrics.map(({ key, label, value, Icon }) => (
          <div key={key} className="rounded-[1.1rem] px-4 py-4">
            <Icon className="h-4 w-4 text-olive" strokeWidth={1.6} aria-hidden="true" />
            <p className="mt-2.5 text-[22px] font-light leading-none tabular-nums text-snoozely-text">
              {value}
            </p>
            <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
              {label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
