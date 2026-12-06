import React, { useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { formatNumber } from '@/lib/health';
import { confidenceMeta, scaledValues } from '@/lib/vision';

const MULTIPLIERS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const FIELDS = [
  { key: 'calories', label: 'kcal' },
  { key: 'protein_g', label: 'protein' },
  { key: 'carbs_g', label: 'carbs' },
  { key: 'fat_g', label: 'fat' },
  { key: 'fiber_g', label: 'fiber' },
  { key: 'sugar_g', label: 'sugar' },
  { key: 'sodium_mg', label: 'sodium mg' },
];

export default function ScanItemCard({ item, onChange, onRemove }) {
  const [open, setOpen] = useState(false);
  const meta = confidenceMeta(item.confidence);
  const values = scaledValues(item);
  const multiplier = Number(item.multiplier) || 1;

  return (
    <li className="rounded-2xl bg-snoozely-card/40 border border-snoozely-border/50 px-3 py-3">
      <div className="flex items-start gap-2">
        <button onClick={() => setOpen((value) => !value)} aria-expanded={open} className="min-w-0 flex-1 text-left">
          <span className="block text-sm text-snoozely-text font-light truncate">{item.name || 'New item'}</span>
          <span className="mt-1 flex items-center gap-1.5 text-[11px] text-snoozely-muted">
            <span className={`px-1.5 py-0.5 rounded-md text-[9px] uppercase tracking-wide ${meta.chip} ${meta.text}`}>
              {meta.label}
            </span>
            <span className="truncate">{item.serving || 'portion not set'}</span>
          </span>
          <span className="block mt-1 text-[11px] text-snoozely-text/80 tabular-nums">
            {formatNumber(values.calories)} kcal · P {Math.round(values.protein_g)} · C {Math.round(values.carbs_g)} · F{' '}
            {Math.round(values.fat_g)}
          </span>
        </button>

        <button
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? `Close ${item.name}` : `Edit ${item.name}`}
          className="icon-btn flex-none"
        >
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} strokeWidth={1.8} />
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-3 border-t border-snoozely-border/60 pt-3">
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.14em] text-snoozely-muted">Food</span>
            <input
              value={item.name}
              onChange={(event) => onChange({ name: event.target.value })}
              placeholder="What is it?"
              className="field mt-1.5 w-full px-3 py-2 text-sm text-snoozely-text outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.14em] text-snoozely-muted">Portion</span>
            <input
              value={item.serving}
              onChange={(event) => onChange({ serving: event.target.value })}
              placeholder="about 1 cup, 150 g"
              className="field mt-1.5 w-full px-3 py-2 text-sm text-snoozely-text outline-none"
            />
          </label>

          <div>
            <span className="text-[10px] uppercase tracking-[0.14em] text-snoozely-muted">Your serving size</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {MULTIPLIERS.map((value) => (
                <button
                  key={value}
                  onClick={() => onChange({ multiplier: value })}
                  className={`chip px-2.5 py-1 text-[11px] ${multiplier === value ? 'chip-active' : ''}`}
                >
                  {value}x
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {FIELDS.map((field) => (
              <label key={field.key} className="block">
                <span className="text-[10px] uppercase tracking-[0.14em] text-snoozely-muted">{field.label}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={item[field.key] ?? ''}
                  onChange={(event) => onChange({ [field.key]: Number(event.target.value) || 0 })}
                  className="field mt-1.5 w-full px-2.5 py-1.5 text-xs tabular-nums text-snoozely-text outline-none"
                />
              </label>
            ))}
          </div>

          <p className="text-[10px] text-snoozely-muted font-light leading-relaxed">
            Values are for the estimated portion, before your serving size is applied.
            {item.basis ? ` Based on ${item.basis}.` : ''}
          </p>

          {item.preparation && (
            <p className="text-[11px] text-snoozely-muted font-light">Appears {item.preparation}.</p>
          )}

          <button
            onClick={onRemove}
            className="flex items-center gap-1.5 text-[11px] text-red-400 font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
            Remove this item
          </button>
        </div>
      )}
    </li>
  );
}
