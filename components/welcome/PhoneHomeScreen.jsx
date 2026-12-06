import React from 'react';
import { Leaf } from 'lucide-react';

const BARS = [46, 62, 38, 70, 52, 78, 58];
const STATS = [
  { label: 'Steps', value: '8,240' },
  { label: 'Sleep', value: '7h 42' },
  { label: 'Heart', value: '58' },
];

export default function PhoneHomeScreen() {
  return (
    <div className="px-3 pb-4 pt-4 text-charcoal">
      <div className="flex items-center justify-between text-[8px] font-medium text-snoozely-muted">
        <span>9:41</span>
        <span className="flex items-center gap-[3px]">
          <span className="h-[3px] w-[3px] rounded-full bg-current" />
          <span className="h-[3px] w-[3px] rounded-full bg-current" />
          <span className="h-[5px] w-[9px] rounded-[2px] bg-current/60" />
        </span>
      </div>

      <p className="mt-3 text-[8px] uppercase tracking-[0.18em] text-snoozely-muted-soft">Wednesday</p>
      <p className="mt-0.5 font-display text-[15px] leading-tight">Good morning, Alex</p>

      <div className="mt-2.5 rounded-2xl border border-snoozely-border bg-ivory p-3">
        <div className="flex items-center justify-between text-[8px] text-snoozely-muted">
          <span>Last night</span>
          <span className="rounded-full bg-sage/30 px-1.5 py-0.5 text-forest">Good</span>
        </div>
        <p className="mt-1.5 font-display text-[26px] leading-none tracking-tight">7h 42m</p>
        <div className="mt-2.5 flex items-end gap-[3px]">
          {BARS.map((height, index) => (
            <span
              key={index}
              className={`flex-1 rounded-sm ${index === 5 ? 'bg-forest' : 'bg-sage/60'}`}
              style={{ height: `${height * 0.26}px` }}
            />
          ))}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {STATS.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-snoozely-border bg-ivory px-2 py-2">
            <p className="text-[7px] uppercase tracking-[0.12em] text-snoozely-muted-soft">{stat.label}</p>
            <p className="mt-0.5 text-[11px] font-medium tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-2 rounded-2xl bg-forest p-2.5 text-ivory">
        <p className="flex items-center gap-1 text-[7px] uppercase tracking-[0.16em] opacity-75">
          <Leaf className="h-2.5 w-2.5" strokeWidth={1.8} />
          Nora's tip
        </p>
        <p className="mt-1 text-[9px] leading-snug">
          Your bedtimes steadied this week. Keep tonight close to eleven.
        </p>
      </div>
    </div>
  );
}
