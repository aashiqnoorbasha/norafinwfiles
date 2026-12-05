import React from 'react';
import { Droplets, Plus } from 'lucide-react';
import { WATER_QUICK_ADDS, formatWater } from '@/lib/water';

export default function HydrationCard({ total = 0, goal = 0, onAdd, busy = false }) {
  const percent = goal > 0 ? Math.min(100, Math.round((total / goal) * 100)) : 0;
  const reached = goal > 0 && total >= goal;

  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[13px] font-medium text-snoozely-text">
          <Droplets className="h-4 w-4 text-forest" strokeWidth={1.7} aria-hidden="true" />
          Water today
        </h2>
        <span className="text-[12px] tabular-nums text-snoozely-muted">
          {formatWater(total)} <span className="text-snoozely-muted-soft">/ {formatWater(goal)}</span>
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-snoozely-muted/15">
        <div
          className="h-full rounded-full bg-forest transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {WATER_QUICK_ADDS.map((amount) => (
          <button
            key={amount}
            type="button"
            disabled={busy}
            onClick={() => onAdd(amount)}
            className="chip inline-flex min-h-11 items-center gap-1.5 px-3.5 text-[12.5px] font-medium disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {formatWater(amount)}
          </button>
        ))}
        <span className="text-[11.5px] text-snoozely-muted-soft">
          {reached ? 'Goal reached today' : `${formatWater(Math.max(0, goal - total))} to go`}
        </span>
      </div>
    </section>
  );
}
