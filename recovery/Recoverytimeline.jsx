import React from 'react';
import { Coffee, Droplets, Leaf, Wind } from 'lucide-react';
import { clockLabel } from '@/lib/recovery';

const ICONS = {
  nap: Coffee,
  mindfulness: Wind,
  break: Leaf,
  water: Droplets,
};

export default function RecoveryTimeline({ entries = [] }) {
  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[20px] font-medium leading-none text-snoozely-text">
          Today's rhythm
        </h2>
        <span className="text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
          {entries.length ? `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}` : 'Empty'}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="mt-3 text-[13.5px] leading-relaxed text-snoozely-muted">
          Nothing logged for today yet. Your day fills in here as you record naps, quiet minutes
          and breaks.
        </p>
      ) : (
        <ol className="mt-4 space-y-0">
          {entries.map((entry, index) => {
            const Icon = ICONS[entry.kind] ?? Leaf;
            return (
              <li key={entry.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-sage/25 text-forest">
                    <Icon className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  {index < entries.length - 1 && <span className="my-1 w-px flex-1 bg-snoozely-border" />}
                </div>
                <div className="flex flex-1 items-start justify-between gap-3 pb-4">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-medium text-snoozely-text">{entry.title}</p>
                    <p className="text-[12px] text-snoozely-muted">{entry.detail}</p>
                  </div>
                  <span className="shrink-0 pt-0.5 text-[12px] tabular-nums text-snoozely-muted-soft">
                    {clockLabel(entry.time) || '—'}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
