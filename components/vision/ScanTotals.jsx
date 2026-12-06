import React from 'react';
import { formatNumber } from '@/lib/health';

export default function ScanTotals({ totals, itemCount }) {
  const macros = [
    { label: 'Protein', value: totals.protein_g },
    { label: 'Carbs', value: totals.carbs_g },
    { label: 'Fat', value: totals.fat_g },
    { label: 'Fiber', value: totals.fiber_g },
  ];

  return (
    <section className="glass-primary rounded-3xl p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-light text-snoozely-text">Estimated meal</h2>
        <span className="text-[11px] text-snoozely-muted">
          {itemCount} item{itemCount === 1 ? '' : 's'}
        </span>
      </div>

      <div className="mt-3 flex items-end gap-2">
        <span className="text-3xl font-light tabular-nums text-snoozely-text">{formatNumber(totals.calories)}</span>
        <span className="text-xs text-snoozely-muted pb-1.5">kcal · estimate</span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {macros.map((macro) => (
          <div key={macro.label} className="rounded-xl bg-snoozely-muted/10 px-2.5 py-2">
            <p className="text-[9px] uppercase tracking-[0.1em] text-snoozely-muted">{macro.label}</p>
            <p className="mt-1 text-xs text-snoozely-text tabular-nums font-light">{Math.round(macro.value)} g</p>
          </div>
        ))}
      </div>

      {(totals.sugar_g > 0 || totals.sodium_mg > 0) && (
        <p className="mt-3 text-[11px] text-snoozely-muted tabular-nums">
          {totals.sugar_g > 0 ? `Sugar ${Math.round(totals.sugar_g)} g` : ''}
          {totals.sugar_g > 0 && totals.sodium_mg > 0 ? ' · ' : ''}
          {totals.sodium_mg > 0 ? `Sodium ${formatNumber(totals.sodium_mg)} mg` : ''}
        </p>
      )}
    </section>
  );
}
