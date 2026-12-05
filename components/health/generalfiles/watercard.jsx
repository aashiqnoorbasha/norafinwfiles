import React from 'react';
import { Droplets, Plus } from 'lucide-react';
import { goalProgress } from '@/lib/health';
import { WATER_QUICK_ADDS, formatWater } from '@/lib/water';

export default function WaterCard({ total = 0, goal = 0, onAdd, onEditGoal }) {
  const percent = goalProgress(total, goal);
  const remaining = Math.max(0, goal - total);
  const reached = goal > 0 && total >= goal;

  return (
    <article className="glass-primary rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-light text-snoozely-text">
          <Droplets className="h-4 w-4 text-sky-400" strokeWidth={1.7} />
          Water today
        </h2>
        <button
          onClick={onEditGoal}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-[13px] font-medium text-snoozely-muted"
        >
          Goal
        </button>
      </div>

      <div className="mt-1 flex items-end justify-between gap-2">
        <div className="flex items-end gap-1.5">
          <span className="text-3xl font-light tabular-nums text-snoozely-text">{formatWater(total)}</span>
          <span className="pb-1.5 text-xs text-snoozely-muted">/ {formatWater(goal)}</span>
        </div>
        <span
          className={`pb-1.5 text-[13px] tabular-nums ${reached ? 'text-emerald-400' : 'text-snoozely-muted'}`}
        >
          {reached ? 'Goal met' : `${formatWater(remaining)} to go`}
        </span>
      </div>

      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-snoozely-muted/15">
        <div
          className="h-full rounded-full bg-sky-500 transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {WATER_QUICK_ADDS.map((amount) => (
          <button
            key={amount}
            onClick={() => onAdd(amount)}
            className="btn-glass flex min-h-11 items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            {formatWater(amount)}
          </button>
        ))}
      </div>

      <p className="mt-3 text-[11px] font-light leading-relaxed text-snoozely-muted">
        Say “Hey Nora, I drank a glass of water” and it lands here.
      </p>
    </article>
  );
}
