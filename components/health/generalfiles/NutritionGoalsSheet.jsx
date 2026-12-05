import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { formatNumber } from '@/lib/health';

const FIELDS = [
  { key: 'calories', label: 'Calories', unit: 'kcal', min: 800, max: 8000 },
  { key: 'protein', label: 'Protein', unit: 'g', min: 0, max: 500 },
  { key: 'carbs', label: 'Carbs', unit: 'g', min: 0, max: 800 },
  { key: 'fat', label: 'Fat', unit: 'g', min: 0, max: 400 },
];

export default function NutritionGoalsSheet({ open, onOpenChange, goals, onSave }) {
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setValues({
        calories: goals?.calories ? String(goals.calories) : '',
        protein: goals?.protein ? String(goals.protein) : '',
        carbs: goals?.carbs ? String(goals.carbs) : '',
        fat: goals?.fat ? String(goals.fat) : '',
      });
      setError('');
    }
    // Primitive deps: a new goals object each render must not reset the inputs.
  }, [open, goals?.calories, goals?.protein, goals?.carbs, goals?.fat]);

  const handleSave = async () => {
    const parsed = {};
    for (const field of FIELDS) {
      const value = Number(values[field.key]);
      if (!Number.isFinite(value) || value < field.min || value > field.max) {
        setError(
          `${field.label} should be between ${formatNumber(field.min)} and ${formatNumber(field.max)} ${field.unit}.`
        );
        return;
      }
      parsed[field.key] = Math.round(value);
    }

    setSaving(true);
    try {
      await onSave({
        calorie_goal: parsed.calories,
        protein_goal_g: parsed.protein,
        carbs_goal_g: parsed.carbs,
        fat_goal_g: parsed.fat,
      });
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || 'Could not save your goals.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-modal rounded-3xl max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-light">Daily nutrition goals</DialogTitle>
          <DialogDescription className="text-xs text-snoozely-muted">
            Set the targets you want your daily intake measured against. You can change them anytime.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map((field) => (
            <label key={field.key} className="block">
              <span className="text-[10px] uppercase tracking-[0.16em] text-snoozely-muted">
                {field.label}
              </span>
              <div className="relative mt-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={values[field.key] ?? ''}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, [field.key]: event.target.value }))
                  }
                  className="field w-full pl-3 pr-11 py-2.5 text-base font-light tabular-nums text-snoozely-text outline-none"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-snoozely-muted">
                  {field.unit}
                </span>
              </div>
            </label>
          ))}
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-liquid w-full py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save goals'}
        </button>
      </DialogContent>
    </Dialog>
  );
}
