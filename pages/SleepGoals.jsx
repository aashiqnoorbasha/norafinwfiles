import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Loader2, Moon, Sun, Check, Target } from 'lucide-react';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import ScreenHeader from '@/components/ScreenHeader';
import GlassToggle from '@/components/ui/glass-toggle';

export default function SleepGoals() {
  useAlarmChecker();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [bedtime, setBedtime] = useState({ h: '10', m: '30', period: 'PM' });
  const [wakeTime, setWakeTime] = useState({ h: '07', m: '00', period: 'AM' });
  const [idealDuration, setIdealDuration] = useState(8);
  const [reminders, setReminders] = useState(true);

  const { data: goal, isLoading } = useQuery({
    queryKey: ['sleepGoal'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const goals = await base44.entities.SleepGoal.filter(
        { created_by: user.email },
        '-created_date',
        1
      );
      return goals[0] || null;
    }
  });

  useEffect(() => {
    if (goal) {
      const parseTime = (time) => {
        if (!time) return null;
        const [h, m] = time.split(':').map(Number);
        const isPM = h >= 12;
        const hour12 = h % 12 || 12;
        return { h: hour12.toString().padStart(2, '0'), m: m.toString().padStart(2, '0'), period: isPM ? 'PM' : 'AM' };
      };
      if (goal.target_bedtime) setBedtime(parseTime(goal.target_bedtime));
      if (goal.target_wake_time) setWakeTime(parseTime(goal.target_wake_time));
      if (goal.ideal_duration_hours) setIdealDuration(goal.ideal_duration_hours);
      if (goal.enable_reminders !== undefined) setReminders(goal.enable_reminders);
    }
  }, [goal]);

  const to24h = (t) => {
    let h = parseInt(t.h);
    if (t.period === 'PM' && h !== 12) h += 12;
    if (t.period === 'AM' && h === 12) h = 0;
    return `${h.toString().padStart(2, '0')}:${t.m}`;
  };

  const saveMutation = useMutation({
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['sleepGoal'] });
      const previousGoal = queryClient.getQueryData(['sleepGoal']);
      queryClient.setQueryData(['sleepGoal'], {
        ...goal,
        target_bedtime: to24h(bedtime),
        target_wake_time: to24h(wakeTime),
        ideal_duration_hours: idealDuration,
        enable_reminders: reminders
      });
      return { previousGoal };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData(['sleepGoal'], context.previousGoal);
    },
    mutationFn: async () => {
      const data = {
        target_bedtime: to24h(bedtime),
        target_wake_time: to24h(wakeTime),
        ideal_duration_hours: idealDuration,
        enable_reminders: reminders
      };
      if (goal) {
        return base44.entities.SleepGoal.update(goal.id, data);
      } else {
        return base44.entities.SleepGoal.create(data);
      }
    },
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ['sleepGoal'] });
      setTimeout(() => setSaved(false), 2000);
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  const TimeSelector = ({ value, onChange, label, icon: Icon }) => (
    <div className="glass-secondary rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-xl bg-indigo-500/10">
          <Icon className="w-4 h-4 text-indigo-400" strokeWidth={1.5} />
        </div>
        <label className="text-snoozely-muted text-sm">{label}</label>
      </div>
      <div className="flex items-center justify-center gap-2">
        <div className="flex flex-col items-center">
          <button type="button" onClick={() => onChange({ ...value, h: ((parseInt(value.h) % 12) + 1).toString().padStart(2, '0') })} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <span className="text-lg">↑</span>
          </button>
          <span className="text-3xl font-extralight text-snoozely-text w-12 text-center">{value.h}</span>
          <button type="button" onClick={() => onChange({ ...value, h: (parseInt(value.h) - 1 || 12).toString().padStart(2, '0') })} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <span className="text-lg">↓</span>
          </button>
        </div>
        <span className="text-2xl font-extralight text-snoozely-muted">:</span>
        <div className="flex flex-col items-center">
          <button type="button" onClick={() => onChange({ ...value, m: ((parseInt(value.m) + 5) % 60).toString().padStart(2, '0') })} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <span className="text-lg">↑</span>
          </button>
          <span className="text-3xl font-extralight text-snoozely-text w-12 text-center">{value.m}</span>
          <button type="button" onClick={() => onChange({ ...value, m: ((parseInt(value.m) - 5 + 60) % 60).toString().padStart(2, '0') })} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <span className="text-lg">↓</span>
          </button>
        </div>
        <button type="button" onClick={() => onChange({ ...value, period: value.period === 'AM' ? 'PM' : 'AM' })} className="ml-2 px-3 py-2 rounded-xl bg-indigo-500/20 text-indigo-400 text-sm font-medium hover:bg-indigo-500/30 transition-colors">
          {value.period}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Personalize" title="Sleep Goals" />

      <div className="glass-subtle flex items-start gap-3 rounded-2xl border-indigo-500/15 p-4">
        <Target className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
        <p className="text-snoozely-muted text-xs leading-relaxed">
          Your goals help Snoozely provide personalized coaching and detect when your sleep patterns drift from your ideal schedule.
        </p>
      </div>

      <TimeSelector value={bedtime} onChange={setBedtime} label="Target Bedtime" icon={Moon} />
      <TimeSelector value={wakeTime} onChange={setWakeTime} label="Target Wake-up" icon={Sun} />

      {/* Ideal Duration */}
      <div className="glass-secondary rounded-2xl p-5">
        <label className="text-snoozely-muted text-sm">Ideal Sleep Duration</label>
        <div className="flex items-center justify-center gap-6 mt-4">
          <button onClick={() => setIdealDuration(d => Math.max(5, d - 0.5))} className="btn-glass w-11 h-11 rounded-full text-snoozely-text text-xl flex items-center justify-center">−</button>
          <div className="text-center">
            <span className="text-4xl font-extralight text-snoozely-text">{idealDuration.toFixed(1)}</span>
            <span className="text-lg text-snoozely-muted ml-1">hrs</span>
          </div>
          <button onClick={() => setIdealDuration(d => Math.min(10, d + 0.5))} className="btn-glass w-11 h-11 rounded-full text-snoozely-text text-xl flex items-center justify-center">+</button>
        </div>
        <div className="mt-4 h-1.5 rounded-full bg-snoozely-muted/20">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${((idealDuration - 5) / 5) * 100}%` }}
          />
        </div>
        <div className="flex justify-between mt-1 text-xs text-snoozely-muted">
          <span>5h</span><span>10h</span>
        </div>
      </div>

      {/* Reminders */}
      <div className="glass-secondary rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-snoozely-text font-light text-sm">Bedtime Reminders</p>
          <p className="text-snoozely-muted text-xs">Get a nudge before your target bedtime</p>
        </div>
        <GlassToggle checked={reminders} onChange={setReminders} />
      </div>

      <button
        onClick={() => saveMutation.mutate()}
        disabled={saveMutation.isPending}
        className={`w-full py-4 rounded-2xl text-base font-medium transition-all duration-300 ${
          saved
            ? 'bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
            : 'btn-liquid'
        }`}
      >
        {saveMutation.isPending ? (
          <Loader2 className="w-5 h-5 animate-spin mx-auto" />
        ) : saved ? (
          <span className="flex items-center justify-center gap-2"><Check className="w-5 h-5" /> Saved</span>
        ) : 'Save Goals'}
      </button>
    </div>
  );
}
