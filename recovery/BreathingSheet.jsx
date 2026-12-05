import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion, useReducedMotion } from 'framer-motion';
import { Play, Square } from 'lucide-react';
import SheetShell from './SheetShell';
import { Button } from '@/components/ui/button';

const PACES = [
  { value: 'gentle', label: 'Gentle', inhale: 4, exhale: 6 },
  { value: 'steady', label: 'Steady', inhale: 4, exhale: 4 },
  { value: 'unhurried', label: 'Unhurried', inhale: 5, exhale: 7 },
];

const LENGTHS = [1, 3, 5];

const clock = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export default function BreathingSheet({ open, onOpenChange, onSave }) {
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState('setup');
  const [paceValue, setPaceValue] = useState('gentle');
  const [minutes, setMinutes] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const pace = PACES.find((item) => item.value === paceValue) ?? PACES[0];
  const totalSeconds = minutes * 60;
  const cycle = pace.inhale + pace.exhale;
  const position = elapsed % cycle;
  const breathingIn = position < pace.inhale;
  const phaseSeconds = breathingIn ? pace.inhale : pace.exhale;
  const cycleIndex = Math.floor(elapsed / cycle);
  const remaining = Math.max(0, totalSeconds - elapsed);

  useEffect(() => {
    if (open) return;
    setStage('setup');
    setElapsed(0);
    setSaved(false);
    setError('');
  }, [open]);

  useEffect(() => {
    if (stage !== 'running') return undefined;
    const id = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage === 'running' && elapsed >= totalSeconds) setStage('summary');
  }, [elapsed, totalSeconds, stage]);

  const start = () => {
    setElapsed(0);
    setStartedAt(format(new Date(), 'HH:mm'));
    setSaved(false);
    setError('');
    setStage('running');
  };

  const handleSave = async () => {
    if (saving || saved) return;
    setSaving(true);
    setError('');
    try {
      await onSave({
        date: format(new Date(), 'yyyy-MM-dd'),
        start_time: startedAt || undefined,
        activity: 'mindful_breathing',
        duration_minutes: Math.max(1, Math.round(elapsed / 60)),
        notes: `${pace.label} pace`,
      });
      setSaved(true);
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
      title="Breathing"
      description={
        stage === 'setup'
          ? 'Follow the circle at a pace that feels comfortable. There is nothing to hold or push through.'
          : undefined
      }
    >
      {stage === 'setup' && (
        <div className="space-y-5">
          <div>
            <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
              Pace
            </span>
            <div className="flex flex-wrap gap-2">
              {PACES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPaceValue(option.value)}
                  className={`chip min-h-11 px-3.5 text-[12.5px] font-medium ${paceValue === option.value ? 'chip-active' : ''}`}
                >
                  {option.label} · {option.inhale}/{option.exhale}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-[11px] uppercase tracking-[0.14em] text-snoozely-muted-soft">
              How long
            </span>
            <div className="flex flex-wrap gap-2">
              {LENGTHS.map((length) => (
                <button
                  key={length}
                  type="button"
                  onClick={() => setMinutes(length)}
                  className={`chip min-h-11 px-3.5 text-[12.5px] font-medium ${minutes === length ? 'chip-active' : ''}`}
                >
                  {length} min
                </button>
              ))}
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={start}>
            <Play className="h-4 w-4" aria-hidden="true" />
            Begin
          </Button>
          <p className="text-center text-[12px] text-snoozely-muted-soft">
            You can stop at any time.
          </p>
        </div>
      )}

      {stage === 'running' && (
        <div className="flex flex-col items-center">
          <div className="relative grid h-60 w-60 place-items-center">
            <div className="absolute h-40 w-40 rounded-full border border-forest/15" aria-hidden="true" />
            <motion.div
              aria-hidden="true"
              key={reduceMotion ? 'static' : `${breathingIn ? 'in' : 'out'}-${cycleIndex}`}
              initial={reduceMotion ? { scale: 1 } : { scale: breathingIn ? 0.86 : 1.1 }}
              animate={reduceMotion ? { scale: 1 } : { scale: breathingIn ? 1.1 : 0.86 }}
              transition={{ duration: reduceMotion ? 0 : phaseSeconds, ease: 'easeInOut' }}
              className="absolute h-44 w-44 rounded-full bg-sage/40"
            />
            <div className="relative text-center" aria-live="polite">
              <p className="font-display text-[26px] font-medium leading-none text-snoozely-text">
                {breathingIn ? 'Breathe in' : 'Breathe out'}
              </p>
              <p className="mt-2 text-[13px] tabular-nums text-snoozely-muted">
                {clock(remaining)} left
              </p>
            </div>
          </div>

          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-snoozely-muted/15">
            <div
              className="h-full rounded-full bg-forest transition-[width] duration-1000 ease-linear"
              style={{ width: `${Math.min(100, Math.round((elapsed / totalSeconds) * 100))}%` }}
            />
          </div>

          <Button variant="outline" size="lg" className="mt-6 w-full" onClick={() => setStage('summary')}>
            <Square className="h-4 w-4" aria-hidden="true" />
            Stop
          </Button>
        </div>
      )}

      {stage === 'summary' && (
        <div className="space-y-5 text-center">
          <div>
            <p className="eyebrow">Session complete</p>
            <p className="mt-2 font-display text-[30px] font-medium leading-none text-snoozely-text">
              {elapsed >= 60 ? `${Math.floor(elapsed / 60)}m ${elapsed % 60}s` : `${elapsed}s`}
            </p>
            <p className="mt-2 text-[13px] text-snoozely-muted">
              {elapsed >= 20
                ? 'A few quiet minutes, recorded only if you want them to be.'
                : 'That was a short one. Nothing was recorded.'}
            </p>
          </div>

          {error && (
            <p role="alert" className="text-[12.5px] text-destructive">
              {error}
            </p>
          )}

          {elapsed >= 20 ? (
            <Button size="lg" className="w-full" onClick={handleSave} loading={saving} disabled={saved}>
              {saved ? 'Saved to recovery' : 'Save to recovery'}
            </Button>
          ) : null}

          <Button
            variant="ghost"
            size="lg"
            className="w-full"
            onClick={() => onOpenChange(false)}
          >
            Done
          </Button>
        </div>
      )}
    </SheetShell>
  );
}
