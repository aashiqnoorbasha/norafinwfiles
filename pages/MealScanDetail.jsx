import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { base44 } from '@/api/base44Client';
import ScreenHeader from '@/components/ScreenHeader';
import ScanPhoto from '@/components/vision/ScanPhoto';
import ScanTotals from '@/components/vision/ScanTotals';
import { MEALS, formatNumber } from '@/lib/health';
import { confidenceMeta } from '@/lib/vision';

const mealLabel = (key) => MEALS.find((meal) => meal.key === key)?.label || 'Meal';

export default function MealScanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: scan, isLoading } = useQuery({
    queryKey: ['mealScan', id],
    queryFn: () => base44.entities.MealScan.get(id),
  });

  const remove = async () => {
    setDeleting(true);
    try {
      await base44.entities.FoodEntry.deleteMany({ scan_id: id });
      await base44.entities.MealScan.delete(id);
      queryClient.invalidateQueries({ queryKey: ['foodEntries'] });
      queryClient.invalidateQueries({ queryKey: ['mealScans'] });
      navigate('/meal-scans');
    } finally {
      setDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!scan) {
    return (
      <div className="space-y-4">
        <ScreenHeader eyebrow="Nora Vision" title="Meal not found" onBack={() => navigate('/meal-scans')} />
        <p className="text-sm text-snoozely-muted font-light">This scan is no longer available.</p>
      </div>
    );
  }

  const items = scan.items || [];
  const totals = {
    calories: scan.calories || 0,
    protein_g: scan.protein_g || 0,
    carbs_g: scan.carbs_g || 0,
    fat_g: scan.fat_g || 0,
    fiber_g: scan.fiber_g || 0,
    sugar_g: items.reduce((sum, item) => sum + (Number(item.sugar_g) || 0), 0),
    sodium_mg: items.reduce((sum, item) => sum + (Number(item.sodium_mg) || 0), 0),
  };

  const when = scan.created_date ? format(parseISO(scan.created_date), 'h:mm a') : '';

  return (
    <div className="space-y-4 pb-4 animate-fade-in">
      <ScreenHeader
        eyebrow={scan.date ? format(parseISO(scan.date), 'EEEE, d MMMM') : 'Nora Vision'}
        title={mealLabel(scan.meal)}
        subtitle={when ? `Scanned at ${when}` : undefined}
        onBack={() => navigate('/meal-scans')}
      />

      <section className="glass-primary rounded-3xl p-3">
        <div className="overflow-hidden rounded-2xl bg-snoozely-muted/10">
          <ScanPhoto uri={scan.photo_uri} alt={scan.summary || 'Meal photo'} className="w-full max-h-[40vh]" />
        </div>
        {scan.summary && <p className="mt-3 px-2 text-xs text-snoozely-text font-light leading-relaxed">{scan.summary}</p>}
      </section>

      <ScanTotals totals={totals} itemCount={scan.item_count || items.length} />

      <section className="glass-primary rounded-3xl p-4">
        <h2 className="text-sm font-light text-snoozely-text">Food items</h2>
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => {
            const meta = confidenceMeta(item.confidence);
            return (
              <li key={`${item.name}-${index}`} className="rounded-2xl bg-snoozely-card/40 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-snoozely-text font-light truncate">{item.name}</p>
                  <span className={`px-1.5 py-0.5 rounded-md text-[9px] uppercase tracking-wide flex-none ${meta.chip} ${meta.text}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="text-[11px] text-snoozely-muted mt-0.5">
                  {item.serving || 'Portion not recorded'}
                  {item.multiplier && Number(item.multiplier) !== 1 ? ` · ${item.multiplier}x serving` : ''}
                </p>
                <p className="text-[11px] text-snoozely-text/80 mt-1 tabular-nums">
                  {formatNumber(item.calories)} kcal · P {Math.round(item.protein_g || 0)} · C{' '}
                  {Math.round(item.carbs_g || 0)} · F {Math.round(item.fat_g || 0)}
                  {item.fiber_g ? ` · Fib ${Math.round(item.fiber_g)}` : ''}
                </p>
              </li>
            );
          })}
        </ul>

        {scan.uncertainty && (
          <p className="mt-3 flex items-start gap-1.5 text-[10px] text-snoozely-muted font-light leading-relaxed">
            <AlertTriangle className="w-3.5 h-3.5 flex-none mt-0.5" strokeWidth={1.8} />
            {scan.uncertainty}
          </p>
        )}

        <p className="mt-3 text-[10px] text-snoozely-muted font-light leading-relaxed">
          Estimated from a photo{scan.model ? ` with ${scan.model}` : ''}. Values are approximate and not verified against a
          nutrition database. Each item is saved in your food log, where you can edit it.
        </p>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => navigate('/food')} className="btn-glass py-3 rounded-2xl text-xs font-medium">
          Open food log
        </button>
        {confirming ? (
          <div className="flex gap-2">
            <button
              onClick={remove}
              disabled={deleting}
              className="btn-liquid btn-danger flex-1 py-3 rounded-2xl text-xs font-medium flex items-center justify-center gap-1.5"
            >
              {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Delete
            </button>
            <button onClick={() => setConfirming(false)} className="btn-glass px-3 py-3 rounded-2xl text-xs font-medium">
              Keep
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="btn-glass py-3 rounded-2xl text-xs font-medium flex items-center justify-center gap-1.5 text-red-400"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
            Delete meal
          </button>
        )}
      </div>
    </div>
  );
}
