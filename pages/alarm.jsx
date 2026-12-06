import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { Bell, BellOff, Clock, Loader2, Plus, Check } from 'lucide-react';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import ScreenHeader from '@/components/ScreenHeader';
import GlassToggle from '@/components/ui/glass-toggle';

export default function Alarm() {
  useAlarmChecker();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [hours, setHours] = useState('07');
  const [minutes, setMinutes] = useState('00');
  const [period, setPeriod] = useState('AM');
  const [saved, setSaved] = useState(false);

  const { data: alarm, isLoading } = useQuery({
    queryKey: ['alarm'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const alarms = await base44.entities.Alarm.filter(
        { created_by: user.email },
        '-created_date',
        1
      );
      return alarms[0] || null;
    }
  });

  useEffect(() => {
    if (alarm?.alarm_time) {
      const [h, m] = alarm.alarm_time.split(':');
      const hourNum = parseInt(h);
      const isPM = hourNum >= 12;
      const hour12 = hourNum % 12 || 12;
      setHours(hour12.toString().padStart(2, '0'));
      setMinutes(m);
      setPeriod(isPM ? 'PM' : 'AM');
    }
  }, [alarm]);

  useEffect(() => {
    if (!alarm?.is_active) return;
    const checkAlarm = () => {
      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();
      const [alarmH, alarmM] = alarm.alarm_time.split(':').map(Number);
      const today = format(now, 'yyyy-MM-dd');

      if (currentH === alarmH && currentM === alarmM && alarm.last_triggered_date !== today) {
        navigate(createPageUrl('AlarmRing'));
      }
    };
    checkAlarm();
    const interval = setInterval(checkAlarm, 5000);
    return () => clearInterval(interval);
  }, [alarm, navigate]);

  const timeString = `${period === 'PM' && hours !== '12' ? parseInt(hours) + 12 : period === 'AM' && hours === '12' ? 0 : parseInt(hours)}:${minutes}`;

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (alarm) {
        return base44.entities.Alarm.update(alarm.id, {
          alarm_time: timeString,
          is_active: true
        });
      } else {
        return base44.entities.Alarm.create({
          alarm_time: timeString,
          is_active: true
        });
      }
    },
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ['alarm'] });
      setTimeout(() => setSaved(false), 2000);
    }
  });

  const toggleMutation = useMutation({
    mutationFn: async (isActive) => {
      return base44.entities.Alarm.update(alarm.id, { is_active: isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alarm'] });
    }
  });

  const incrementHours = () => {
    setHours(h => {
      const num = (parseInt(h) % 12) + 1;
      return num.toString().padStart(2, '0');
    });
  };
  const decrementHours = () => {
    setHours(h => {
      let num = parseInt(h) - 1;
      if (num < 1) num = 12;
      return num.toString().padStart(2, '0');
    });
  };
  const incrementMinutes = () => {
    setMinutes(m => {
      const num = (parseInt(m) + 1) % 60;
      return num.toString().padStart(2, '0');
    });
  };
  const decrementMinutes = () => {
  setMinutes(m => {
      let num = parseInt(m) - 1;
      if (num < 0) num = 59;
      return num.toString().padStart(2, '0');
    });
  };

  const getNextAlarm = () => {
    if (!alarm?.is_active) return null;
    const now = new Date();
    const [aH, aM] = alarm.alarm_time.split(':').map(Number);
    const next = new Date(now);
    next.setHours(aH, aM, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);

    const diff = next - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  const SpinButton = ({ onUp, onDown, value }) => (
    <div className="flex flex-col items-center">
      <button type="button" onClick={onUp} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-snoozely-muted hover:text-indigo-400 transition-colors">
        <Plus className="w-5 h-5 rotate-45" strokeWidth={1.5} />
      </button>
      <span className="text-4xl font-extralight text-snoozely-text w-14 text-center">{value}</span>
      <button type="button" onClick={onDown} className="min-w-[44px] min-h-[44px] flex items-center justify-center text-snoozely-muted hover:text-indigo-400 transition-colors">
        <Plus className="w-5 h-5 rotate-[-135deg]" strokeWidth={1.5} />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Wake Up" title="Alarm" />

      <div className={`glass-elevated rounded-3xl p-6 transition-all duration-300 ${
        alarm?.is_active ? 'ring-1 ring-indigo-500/25' : ''
      }`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl transition-colors ${
              alarm?.is_active ? 'bg-indigo-500/20 text-indigo-400' : 'bg-snoozely-muted/10 text-snoozely-muted'
            }`}>
              {alarm?.is_active ? <Bell className="w-5 h-5" strokeWidth={1.5} /> : <BellOff className="w-5 h-5" strokeWidth={1.5} />}
            </div>
            <div>
              <p className="text-snoozely-text font-light text-sm">
                {alarm?.is_active ? 'Alarm On' : 'Alarm Off'}
              </p>
              {alarm?.is_active && getNextAlarm() && (
                <p className="text-snoozely-muted text-xs">Rings in {getNextAlarm()}</p>
              )}
            </div>
          </div>
          {alarm && (
            <GlassToggle
              checked={alarm.is_active}
              onChange={(v) => toggleMutation.mutate(v)}
              disabled={toggleMutation.isPending}
            />
          )}
        </div>

        <div className="flex items-center justify-center gap-3 py-4">
          <SpinButton value={hours} onUp={incrementHours} onDown={decrementHours} />
          <span className="text-3xl font-extralight text-snoozely-muted pb-2">:</span>
          <SpinButton value={minutes} onUp={incrementMinutes} onDown={decrementMinutes} />
          <button
            type="button"
            onClick={() => setPeriod(p => p === 'AM' ? 'PM' : 'AM')}
            className="ml-3 px-4 py-2 rounded-xl bg-indigo-500/20 text-indigo-400 text-sm font-medium hover:bg-indigo-500/30 transition-colors"
          >
            {period}
          </button>
        </div>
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
          <span className="flex items-center justify-center gap-2">
            <Check className="w-5 h-5" /> Saved
          </span>
        ) : (
          'Save Alarm'
        )}
      </button>

      <div className="glass-subtle rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <Clock className="w-4 h-4 text-snoozely-muted mt-0.5 flex-shrink-0" strokeWidth={1.5} />
          <p className="text-snoozely-muted text-xs leading-relaxed">
            When the alarm rings, you'll need to report your bedtime and sleep quality to dismiss it.
            Keep the app open for the alarm to trigger.
          </p>
        </div>
      </div>
    </div>
  );
}
