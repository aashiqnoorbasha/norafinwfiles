import React from 'react';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const BARS = [38, 55, 44, 66, 58, 74, 62];
const TRENDS = [
  { label: 'Sleep consistency', value: '+8%' },
  { label: 'Average steps', value: '+12%' },
  { label: 'Resting heart rate', value: '−2 bpm' },
];

export default function PhoneInsightsScreen() {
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

      <p className="mt-3 text-[8px] uppercase tracking-[0.18em] text-snoozely-muted-soft">This week</p>
      <p className="mt-0.5 font-display text-[15px] leading-tight">Your wellness</p>

      <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-snoozely-border bg-ivory p-3">
        <div
          className="grid h-14 w-14 place-items-center rounded-full"
          style={{
            background:
              'conic-gradient(hsl(var(--forest)) 0% 82%, hsl(var(--sage) / 0.35) 82% 100%)',
          }}
        >
          <div className="grid h-11 w-11 place-items-center rounded-full bg-ivory">
            <span className="font-display text-[15px] leading-none">82</span>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-[9px] font-medium">Steady week</p>
          <p className="mt-0.5 text-[8px] leading-snug text-snoozely-muted">
            Sleep and movement are both holding above your usual range.
          </p>
        </div>
      </div>

      <div className="mt-2 rounded-2xl border border-snoozely-border bg-ivory p-3">
        <div className="flex items-end gap-[4px]">
          {BARS.map((height, index) => (
            <span
              key={index}
              className={`flex-1 rounded-sm ${index === 5 ? 'bg-forest' : 'bg-sage/55'}`}
              style={{ height: `${height * 0.42}px` }}
            />
          ))}
        </div>
        <div className="mt-1.5 flex gap-[4px]">
          {DAYS.map((day, index) => (
            <span key={index} className="flex-1 text-center text-[7px] text-snoozely-muted-soft">
              {day}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-2 rounded-2xl border border-snoozely-border bg-ivory p-2.5">
        <p className="text-[7px] uppercase tracking-[0.16em] text-snoozely-muted-soft">Your trends</p>
        <div className="mt-1.5 space-y-1.5">
          {TRENDS.map((trend) => (
            <div key={trend.label} className="flex items-center justify-between">
              <span className="text-[9px] text-snoozely-muted">{trend.label}</span>
              <span className="text-[9px] font-medium text-forest">{trend.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
