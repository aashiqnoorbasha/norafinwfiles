import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { formatWater } from '@/lib/water';

const MIN_GOAL = 500;
const MAX_GOAL = 6000;

export default function WaterGoalSheet({ open, onOpenChange, currentGoal, onSave }) {
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setValue(currentGoal ? String(currentGoal) : '');
      setError('');
    }
  }, [open, currentGoal]);

  const handleSave = async () => {
    const ml = Number(value);
    if (!Number.isFinite(ml) || ml < MIN_GOAL || ml > MAX_GOAL) {
      setError(`Choose a goal between ${formatWater(MIN_GOAL)} and ${formatWater(MAX_GOAL)}.`);
      return;
    }

    setSaving(true);
    try {
      await onSave(Math.round(ml));
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || 'Could not save your water goal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-modal rounded-3xl max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-light">Daily water goal</DialogTitle>
          <DialogDescription className="text-xs text-snoozely-muted">
            Nora counts every drink against this target and tells you when you pass it.
          </DialogDescription>
        </DialogHeader>

        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.16em] text-snoozely-muted">Goal</span>
          <div className="relative mt-2">
            <input
              type="number"
              inputMode="numeric"
              step="50"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="field w-full pl-3 pr-12 py-2.5 text-base font-light tabular-nums text-snoozely-text outline-none"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-snoozely-muted">ml</span>
          </div>
        </label>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-liquid flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-medium"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save goal'}
        </button>
      </DialogContent>
    </Dialog>
  );
}
