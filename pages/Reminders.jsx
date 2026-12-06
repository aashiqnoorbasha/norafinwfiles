import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Check, Moon, Sun, Volume2, BellRing, ChevronUp, ChevronDown } from 'lucide-react';
import ScreenHeader from '@/components/ScreenHeader';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import GlassToggle from '@/components/ui/glass-toggle';

const soundOptions = [
  { id: 'chime', label: 'Chime' },
  { id: 'bells', label: 'Bells' },
  { id: 'forest', label: 'Forest' },
  { id: 'ocean', label: 'Ocean Waves' },
  { id: 'piano', label: 'Soft Piano' },
  { id: 'rain', label: 'Gentle Rain' }
];

export default function Reminders() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);

  const [bedtimeReminder, setBedtimeReminder] = useState({
    enabled: true,
    time: { h: '10', m: '00', period: 'PM' },
    sound: 'chime'
  });
  const [morningReminder, setMorningReminder] = useState({
    enabled: true,
    time: { h: '07', m: '00', period: 'AM' },
    sound: 'piano'
  });
  const [windDown, setWindDown] = useState(true);

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  useEffect(() => {
    if (user) {
      const data = user.reminder_settings;
      if (data?.bedtime) setBedtimeReminder(data.bedtime);
      if (data?.morning) setMorningReminder(data.morning);
      if (data?.wind_down !== undefined) setWindDown(data.wind_down);
    }
  }, [user]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return base44.auth.updateMe({
        reminder_settings: {
          bedtime: bedtimeReminder,
          morning: morningReminder,
          wind_down: windDown
        }
      });
    },
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setTimeout(() => setSaved(false), 2000);
    }
  });

  const SpinTime = ({ value, onChange }) => {
    const adjustH = (dir) => {
      let num = parseInt(value.h);
      num = dir === 'up' ? (num % 12) + 1 : (num - 2 + 12) % 12 + 1;
      onChange({ ...value, h: num.toString().padStart(2, '0') });
    };
    const adjustM = (dir) => {
      let num = parseInt(value.m);
      num = dir === 'up' ? (num + 5) % 60 : (num - 5 + 60) % 60;
      onChange({ ...value, m: num.toString().padStart(2, '0') });
    };
    return (
      <div className="flex items-center justify-center gap-2">
        <div className="flex flex-col items-center">
          <button type="button" onClick={() => adjustH('up')} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <ChevronUp className="w-4 h-4" />
          </button>
          <span className="text-2xl font-extralight text-snoozely-text w-10 text-center">{value.h}</span>
          <button type="button" onClick={() => adjustH('down')} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
        <span className="text-xl font-extralight text-snoozely-muted">:</span>
        <div className="flex flex-col items-center">
          <button type="button" onClick={() => adjustM('up')} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <ChevronUp className="w-4 h-4" />
          </button>
          <span className="text-2xl font-extralight text-snoozely-text w-10 text-center">{value.m}</span>
          <button type="button" onClick={() => adjustM('down')} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...value, period: value.period === 'AM' ? 'PM' : 'AM' })}
          className="ml-1 px-3 py-2 rounded-xl bg-indigo-500/20 text-indigo-400 text-sm font-medium hover:bg-indigo-500/30 transition-colors"
        >
          {value.period}
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Routine" title="Reminders" />

      <div className="glass-subtle flex items-start gap-3 rounded-2xl border-indigo-500/15 p-4">
        <BellRing className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
        <p className="text-snoozely-muted text-xs leading-relaxed">
          Set custom reminders for your bedtime and morning routine. Choose from soothing notification sounds to gently guide your day.
        </p>
      </div>

      {/* Bedtime Reminder */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">Bedtime Reminder</p>
        <div className="glass-secondary rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10">
                <Moon className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-snoozely-text font-light text-sm">Wind Down Alert</p>
                <p className="text-snoozely-muted text-xs">Time to start your bedtime routine</p>
              </div>
            </div>
            <GlassToggle checked={bedtimeReminder.enabled} onChange={(v) => setBedtimeReminder(prev => ({ ...prev, enabled: v }))} />
          </div>
          {bedtimeReminder.enabled && (
            <>
              <div className="h-px bg-snoozely-border" />
              <SpinTime value={bedtimeReminder.time} onChange={(t) => setBedtimeReminder(prev => ({ ...prev, time: t }))} />
              <div>
                <p className="text-snoozely-muted text-xs mb-2 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" /> Notification Sound
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {soundOptions.map(sound => (
                    <button
                      key={sound.id}
                      onClick={() => setBedtimeReminder(prev => ({ ...prev, sound: sound.id }))}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        bedtimeReminder.sound === sound.id
                          ? 'chip chip-active'
                          : 'chip'
                      }`}
                    >
                      {sound.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Morning Reminder */}
      <div className="space-y-2">
        <p className="text-snoozely-muted text-xs uppercase tracking-wider px-1">Morning Reminder</p>
        <div className="glass-secondary rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10">
                <Sun className="w-5 h-5 text-amber-400" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-snoozely-text font-light text-sm">Morning Check-in</p>
                <p className="text-snoozely-muted text-xs">Log how you slept each morning</p>
              </div>
            </div>
            <GlassToggle checked={morningReminder.enabled} onChange={(v) => setMorningReminder(prev => ({ ...prev, enabled: v }))} />
          </div>
          {morningReminder.enabled && (
            <>
              <div className="h-px bg-snoozely-border" />
              <SpinTime value={morningReminder.time} onChange={(t) => setMorningReminder(prev => ({ ...prev, time: t }))} />
              <div>
                <p className="text-snoozely-muted text-xs mb-2 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" /> Notification Sound
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {soundOptions.map(sound => (
                    <button
                      key={sound.id}
                      onClick={() => setMorningReminder(prev => ({ ...prev, sound: sound.id }))}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        morningReminder.sound === sound.id
                          ? 'chip chip-active'
                          : 'chip'
                      }`}
                    >
                      {sound.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Wind Down */}
      <div className="glass-secondary rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-snoozely-text font-light text-sm">30-Minute Wind-Down</p>
          <p className="text-snoozely-muted text-xs">Get a heads-up before your bedtime reminder</p>
        </div>
        <GlassToggle checked={windDown} onChange={setWindDown} />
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
        ) : 'Save Reminders'}
      </button>
    </div>
  );
}
