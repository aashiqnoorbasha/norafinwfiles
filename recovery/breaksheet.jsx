import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import SheetShell from './SheetShell';
import { Button } from '@/components/ui/button';
import { BREAK_TYPES } from '@/lib/recovery';

const DURATIONS = [5, 10, 15, 20];

const emptyForm = () => ({
  date: format(new Date(), 'yyyy-MM-dd'),
  start_time: '',
  break_type: 'quiet',
  duration: 10,
  notes: '',
});

export default function BreakSheet({ open, onOpenChange, entry, onSave }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    if (entry) {
      setForm({
        date: entry.date,
        start_time: entry.start_time || '',
        break_type: entry.break_type || 'quiet',
        duration: entry.duration_minutes || 10,
        notes: entry.notes || '',
      });
    } else {
      setForm(emptyForm());
    }
  }, [open, entry]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const durationValue = Number(form.duration);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.date) {
      setError('Add the date of the break.');
      return;
    }
    if (form.date > today) {
      setError('A break cannot be logged in the future.');
      return;
    }
    if (!durationValue || durationValue < 1 || durationValue > 240) {
      setError('Choose a length between 1 and 240 minutes.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          date: form.date,
          start_time: form.start_time || undefined,
          break_type: form.break_type,
          duration_minutes: durationValue,
          notes: form.notes.trim() || undefined,
        },
        entry?.id
      );
      onOpenChange(false);
    } catch (err) {
      setError('That break could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SheetShell
      open={open}
      onOpenChange={onOpenChange}
      title={entry ? 'Edit break' : 'Log a break'}
      description="A short step away counts as recovery too."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
            Kind of break
          </span>
          <div className="flex flex-wrap gap-2">
            {BREAK_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setForm({ ...form, break_type: type.value })}
                className={`chip min-h-11 px-3.5 text-[12.5px] font-medium ${form.break_type === type.value ? 'chip-active' : ''}`}
              >
                {type.label}
              </button>
            ))}
          </div>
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
                min="1"
                max="240"
                value={form.duration}
                onChange={(event) => setForm({ ...form, duration: event.target.value })}
                className="w-14 bg-transparent text-[13px] tabular-nums text-snoozely-text outline-none"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
              Date
            </span>
            <input
              type="date"
              value={form.date}
              max={today}
              onChange={(event) => setForm({ ...form, date: event.target.value })}
              className="field h-12 w-full bg-transparent px-3 text-[14px] text-snoozely-text outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
              Time (optional)
            </span>
            <input
              type="time"
              value={form.start_time}
              onChange={(event) => setForm({ ...form, start_time: event.target.value })}
              className="field h-12 w-full bg-transparent px-3 text-[14px] tabular-nums text-snoozely-text outline-none"
            />
          </label>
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
            placeholder="What you did with the time"
            className="field w-full bg-transparent px-3 py-2.5 text-[13.5px] text-snoozely-text outline-none placeholder:text-snoozely-muted-soft"
          />
        </label>

        {error && (
          <p role="alert" className="text-[12.5px] text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" loading={saving}>
          {entry ? 'Save changes' : 'Save break'}
        </Button>
      </form>
    </SheetShell>
  );
}
