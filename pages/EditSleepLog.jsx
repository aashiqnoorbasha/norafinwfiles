import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { Moon, Sun, MoonStar, Plus, X, Loader2, Check } from 'lucide-react';
import TimePicker from '@/components/sleep/TimePicker';
import QualitySelector from '@/components/sleep/QualitySelector';
import ReviewRow from '@/components/sleep/log/ReviewRow';
import ScreenHeader from '@/components/ScreenHeader';
import { SLEEP_FACTORS, calcDurationHours, formatDuration } from '@/lib/sleepTime';
import { format, parseISO } from 'date-fns';

export default function EditSleepLog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(null);
  const [showFellAsleep, setShowFellAsleep] = useState(false);

  const { data: log, isLoading } = useQuery({
    queryKey: ['sleepLog', id],
    queryFn: async () => base44.entities.SleepLog.get(id),
    enabled: !!id,
  });

  useEffect(() => {
    if (log && !form) {
      setForm({
        bedtime: log.bedtime,
        fell_asleep_time: log.fell_asleep_time || null,
        wake_time: log.wake_time,
        quality: log.quality,
        mood: log.mood || '',
        factors: log.factors || [],
        notes: log.notes || '',
      });
      setShowFellAsleep(!!log.fell_asleep_time);
    }
  }, [log, form]);

  const update = (patch) => setForm({ ...form, ...patch });

  const toggleFactor = (f) => {
    const has = form.factors.includes(f);
    update({ factors: has ? form.factors.filter(x => x !== f) : [...form.factors, f] });
  };

  const duration = form ? calcDurationHours(form.fell_asleep_time || form.bedtime, form.wake_time) : 0;

  const saveMutation = useMutation({
    mutationFn: async () => {
      await base44.entities.SleepLog.update(id, {
        bedtime: form.bedtime,
        fell_asleep_time: form.fell_asleep_time || null,
        wake_time: form.wake_time,
        quality: form.quality,
        mood: form.mood || null,
        factors: form.factors,
        notes: form.notes || '',
        duration_hours: parseFloat(duration.toFixed(2)),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleepLogs'] });
      queryClient.invalidateQueries({ queryKey: ['sleepLog', id] });
      navigate(-1);
    }
  });

  if (isLoading || !form) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader
        title="Edit Sleep Log"
        subtitle={log ? format(parseISO(log.date), 'EEEE, MMM d') : ''}
      />

      <div className="space-y-4">
        <ReviewRow label="Bedtime">
          <TimePicker label="Bedtime" icon={Moon} value={form.bedtime} onChange={(v) => update({ bedtime: v })} />
        </ReviewRow>

        {showFellAsleep ? (
          <ReviewRow label="Estimated Sleep Time">
            <div className="relative">
              <TimePicker label="Fell Asleep" icon={MoonStar} value={form.fell_asleep_time || form.bedtime} onChange={(v) => update({ fell_asleep_time: v })} />
              <button
                type="button"
                onClick={() => { setShowFellAsleep(false); update({ fell_asleep_time: null }); }}
                className="absolute top-3 right-3 text-snoozely-muted/60 hover:text-snoozely-text transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </ReviewRow>
        ) : (
          <button
            type="button"
            onClick={() => { setShowFellAsleep(true); update({ fell_asleep_time: form.bedtime }); }}
            className="flex items-center gap-2 text-snoozely-muted hover:text-indigo-400 text-sm font-light py-1 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add estimated sleep time
          </button>
        )}

        <ReviewRow label="Wake Time">
          <TimePicker label="Wake Time" icon={Sun} value={form.wake_time} onChange={(v) => update({ wake_time: v })} />
        </ReviewRow>

        <ReviewRow label="Sleep Duration">
          <div className="glass-secondary rounded-2xl p-5">
            <p className="text-3xl font-extralight text-snoozely-text tabular-nums">{formatDuration(duration)}</p>
          </div>
        </ReviewRow>

        <ReviewRow label="Sleep Quality">
          <div className="glass-secondary rounded-2xl p-5">
            <QualitySelector value={form.quality} onChange={(q) => update({ quality: q })} />
          </div>
        </ReviewRow>

        <ReviewRow label="Mood">
          <input
            type="text"
            value={form.mood}
            onChange={(e) => update({ mood: e.target.value })}
            placeholder="How did you feel?"
            className="field w-full p-4 text-snoozely-text font-light text-sm placeholder:text-snoozely-muted/50"
          />
        </ReviewRow>

        <ReviewRow label="Factors">
          <div className="flex flex-wrap gap-2">
            {SLEEP_FACTORS.map((f) => {
              const active = form.factors.includes(f);
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => toggleFactor(f)}
                  className={`px-4 py-2 text-sm font-light ${active ? 'chip chip-active' : 'chip'}`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </ReviewRow>

        <ReviewRow label="Notes">
          <textarea
            value={form.notes}
            onChange={(e) => update({ notes: e.target.value })}
            placeholder="Anything else about your sleep?"
            rows={3}
            className="field w-full p-4 text-snoozely-text font-light text-sm placeholder:text-snoozely-muted/50 resize-none"
          />
        </ReviewRow>
      </div>

      <button
        type="button"
        onClick={() => saveMutation.mutate()}
        disabled={saveMutation.isPending}
        className="btn-liquid w-full py-5 rounded-2xl text-base font-light flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {saveMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-5 h-5" /> Save Changes</>}
      </button>
    </div>
  );
}
