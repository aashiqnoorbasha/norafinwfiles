import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Star } from 'lucide-react';
import SheetShell from './SheetShell';
import { Button } from '@/components/ui/button';
import { addMinutesToClock, clockLabel, durationBetween } from '@/lib/recovery';

const DURATIONS = [20, 30, 45, 60];

const emptyForm = () => ({
  date: format(new Date(), 'yyyy-MM-dd'),
  start_time: '14:00',
  duration: 30,
  quality: 3,
  notes: '',
});

export default function NapSheet({ open, onOpenChange, nap, onSave }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    if (nap) {
      setForm({
        date: nap.date,
        start_time: nap.start_time,
        duration:
          Number(nap.duration_minutes) ||
          durationBetween(nap.start_time, nap.end_time) ||
          30,
        quality: nap.quality || 3,
        notes: nap.notes || '',
      });
    } else {
      setForm(emptyForm());
    }
  }, [open, nap]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const endTime = addMinutesToClock(form.start_time, form.duration);
  const durationValue = Number(form.duration);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.date || !form.start_time) {
      setError('Add a date and a start time.');
      return;
    }
    if (form.date > today) {
      setError('A nap cannot be logged in the future.');
      return;
    }
    if (!durationValue || durationValue < 5 || durationValue > 480) {
      setError('Choose a length between 5 and 480 minutes.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          date: form.date,
          start_time: form.start_time,
          end_time: endTime,
          duration_minutes: durationValue,
          quality: Number(form.quality),
          notes: form.notes.trim() || undefined,
        },
        nap?.id
      );
      onOpenChange(false);
    } catch (err) {
      setError('That nap could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SheetShell
      open={open}
      onOpenChange={onOpenChange}
      title={nap ? 'Edit nap' : 'Log a nap'}
      description="Record when you rested and how long for."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
              Date
            </span>
            <input
              type="date"
              value={form.date}
              min="2000-01-01"
              max={today}
              onChange={(event) => setForm({ ...form, date: event.target.value })}
              className="field h-12 w-full bg-transparent px-3 text-[14px] text-snoozely-text outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
              Started
            </span>
            <input
              type="time"
              value={form.start_time}
              onChange={(event) => setForm({ ...form, start_time: event.target.value })}
              className="field h-12 w-full bg-transparent px-3 text-[14px] tabular-nums text-snoozely-text outline-none"
            />
          </label>
        </div>

        <div>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
            Length
          </span>
          <div className="flex flex-wrap gap-2">
            {DURATIONS.map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => setForm({ ...form, duration: minutes })}
                className={`chip min-h-11 px-3.5 text-[12.5px] font-medium ${durationValue === minutes ? 'chip-active' : ''}`}
              >
                {minutes} min
              </button>
            ))}
            <label className="chip inline-flex min-h-11 items-center gap-2 px-3.5">
              <span className="text-[12px] text-snoozely-muted">Other</span>
              <input
                type="number"
                min="5"
                max="480"
                step="5"
                value={form.duration}
                onChange={(event) => setForm({ ...form, duration: event.target.value })}
                className="w-14 bg-transparent text-[13px] tabular-nums text-snoozely-text outline-none"
              />
            </label>
          </div>
          <p className="mt-2 text-[12px] tabular-nums text-snoozely-muted">
            {clockLabel(form.start_time)} → {clockLabel(endTime)}
          </p>
        </div>

        <div>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
            How did it feel?
          </span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => setForm({ ...form, quality: rating })}
                aria-label={`Rate ${rating} of 5`}
                aria-pressed={Number(form.quality) >= rating}
                className="grid h-11 w-11 place-items-center rounded-xl text-snoozely-muted transition-colors hover:text-olive"
              >
                <Star
                  className={`h-6 w-6 ${Number(form.quality) >= rating ? 'fill-olive text-olive' : 'text-snoozely-muted/40'}`}
                  strokeWidth={1.4}
                />
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
            Note (optional)
          </span>
          <textarea
            value={form.notes}
            maxLength={300}
            rows={2}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
            placeholder="Anything worth remembering"
            className="field w-full bg-transparent px-3 py-2.5 text-[13.5px] text-snoozely-text outline-none placeholder:text-snoozely-muted-soft"
          />
        </label>

        {error && (
          <p role="alert" className="text-[12.5px] text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" loading={saving}>
          {nap ? 'Save changes' : 'Save nap'}
        </Button>
      </form>
    </SheetShell>
  );
}
