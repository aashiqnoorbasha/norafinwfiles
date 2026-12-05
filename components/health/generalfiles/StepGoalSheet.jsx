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

export default function StepGoalSheet({ open, onOpenChange, currentGoal, onSave }) {
  const [goal, setGoal] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setGoal(currentGoal ? String(currentGoal) : '');
      setError('');
    }
  }, [open, currentGoal]);

  const handleSave = async () => {
    const value = Number(goal);
    if (!Number.isFinite(value) || value < 500 || value > 100000) {
      setError('Choose a goal between 500 and 100,000 steps.');
      return;
    }
    setSaving(true);
    try {
      await onSave(Math.round(value));
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || 'Could not save your goal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-modal rounded-3xl max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-light">Daily step goal</DialogTitle>
          <DialogDescription className="text-xs text-snoozely-muted">
            Pick a number that fits your routine. You can change it anytime.
          </DialogDescription>
        </DialogHeader>

        <label className="block">
          <span className="text-[10px] uppercase tracking-[0.16em] text-snoozely-muted">Steps per day</span>
          <input
            type="number"
            inputMode="numeric"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            placeholder="8000"
            className="field mt-2 w-full px-4 py-3 text-2xl font-light tabular-nums text-snoozely-text outline-none"
          />
        </label>

        {currentGoal > 0 && (
          <p className="text-[11px] text-snoozely-muted">Currently {formatNumber(currentGoal)} steps.</p>
        )}
        {error && <p className="text-xs text-red-400">{error}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-liquid w-full py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save goal'}
        </button>
      </DialogContent>
    </Dialog>
  );
}
