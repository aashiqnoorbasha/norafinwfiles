import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import SheetShell from './SheetShell';
import { Button } from '@/components/ui/button';
import { MINDFULNESS_ACTIVITIES } from '@/lib/recovery';

const DURATIONS = [5, 10, 15, 20, 30];

const emptyForm = () => ({
  date: format(new Date(), 'yyyy-MM-dd'),
  start_time: '',
  activity: 'meditation',
  duration: 10,
  notes: '',
});

export default function MindfulnessSheet({ open, onOpenChange, session, onSave }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    if (session) {
      setForm({
        date: session.date,
        start_time: session.start_time || '',
        activity: session.activity || 'meditation',
        duration: session.duration_minutes || 10,
        notes: session.notes || '',
      });
    } else {
      setForm(emptyForm());
    }
  }, [open, session]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const durationValue = Number(form.duration);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.date) {
      setError('Add the date of the session.');
      return;
    }
    if (form.date > today) {
      setError('A session cannot be logged in the future.');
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
          activity: form.activity,
          duration_minutes: durationValue,
          notes: form.notes.trim() || undefined,
        },
        session?.id
      );
      onOpenChange(false);
    } catch (err) {
      setError('That session could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SheetShell
      open={open}
      onOpenChange={onOpenChange}
      title={session ? 'Edit session' : 'Log a session'}
      description="Note the quiet time you made for yourself."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
            Practice
          </span>
          <div className="flex flex-wrap gap-2">
            {MINDFULNESS_ACTIVITIES.map((activity) => (
              <button
                key={activity.value}
                type="button"
                onClick={() => setForm({ ...form, activity: activity.value })}
                className={`chip min-h-11 px-3.5 text-[12.5px] font-medium ${form.activity === activity.value ? 'chip-active' : ''}`}
              >
                {activity.label}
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
            placeholder="How the session went"
            className="field w-full bg-transparent px-3 py-2.5 text-[13.5px] text-snoozely-text outline-none placeholder:text-snoozely-muted-soft"
          />
        </label>

        {error && (
          <p role="alert" className="text-[12.5px] text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" loading={saving}>
          {session ? 'Save changes' : 'Save session'}
        </Button>
      </form>
    </SheetShell>
  );
}
