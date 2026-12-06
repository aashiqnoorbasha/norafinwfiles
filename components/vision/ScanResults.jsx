import React from 'react';
import { Loader2, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { MEALS } from '@/lib/health';
import ScanTotals from '@/components/vision/ScanTotals';
import ScanItemCard from '@/components/vision/ScanItemCard';
import MealQnA from '@/components/vision/MealQnA';
import { sumItems } from '@/lib/vision';

export default function ScanResults({
  photoSrc,
  summary,
  uncertainty,
  items,
  meal,
  onMealChange,
  onItemChange,
  onRemoveItem,
  onAddItem,
  onRecalculate,
  recalculating,
  onSave,
  saving,
  error,
  qnaContext,
}) {
  const named = items.filter((item) => item.name.trim());
  const totals = sumItems(named);

  return (
    <div className="space-y-4">
      <section className="glass-primary rounded-3xl p-3">
        <div className="overflow-hidden rounded-2xl bg-snoozely-muted/10">
          <img src={photoSrc} alt="Meal being reviewed" className="w-full max-h-[30vh] object-cover" />
        </div>
        {summary && <p className="mt-3 px-2 text-xs text-snoozely-text font-light leading-relaxed">{summary}</p>}
        <div className="mt-3 px-2 pb-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-snoozely-muted">Meal</span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {MEALS.map((option) => (
              <button
                key={option.key}
                onClick={() => onMealChange(option.key)}
                className={`chip px-2.5 py-1 text-[11px] ${meal === option.key ? 'chip-active' : ''}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <ScanTotals totals={totals} itemCount={named.length} />

      <section className="glass-primary rounded-3xl p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-light text-snoozely-text">What Nora found</h2>
          <span className="text-[10px] text-snoozely-muted">Tap to correct</span>
        </div>

        {items.length === 0 ? (
          <p className="mt-3 text-xs text-snoozely-muted font-light">
            No food items left. Add one to keep this meal.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <ScanItemCard
                key={item.key}
                item={item}
                onChange={(patch) => onItemChange(item.key, patch)}
                onRemove={() => onRemoveItem(item.key)}
              />
            ))}
          </ul>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={onAddItem}
            className="btn-glass py-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            Add item
          </button>
          <button
            onClick={onRecalculate}
            disabled={recalculating || !named.length}
            className="btn-glass py-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {recalculating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.8} />
            )}
            Recalculate
          </button>
        </div>

        <p className="mt-3 text-[10px] text-snoozely-muted font-light leading-relaxed">
          {uncertainty || 'Portions are estimated from a single photo. Hidden oils, sauces and exact weights cannot be known.'}
        </p>
      </section>

      <MealQnA context={qnaContext} />

      {error && <p className="text-xs text-red-400 text-center">{error}</p>}

      <button
        onClick={onSave}
        disabled={saving || !named.length}
        className="btn-liquid w-full py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" strokeWidth={2} />}
        Save this meal
      </button>

      <p className="text-[10px] text-snoozely-muted text-center font-light leading-relaxed">
        Saved items go into today's food log and can be edited there at any time. All values are estimates, not measurements.
      </p>
    </div>
  );
}
