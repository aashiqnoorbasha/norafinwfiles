import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { Bell, Star, Check, Loader2 } from 'lucide-react';
import { calcDurationHours, QUALITY_LABELS } from '@/lib/sleepTime';

export default function AlarmRing() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentTime, setCurrentTime] = useState('');
  const [bedtime, setBedtime] = useState('23:00');
  const [quality, setQuality] = useState(0);
  const [pulsing, setPulsing] = useState(true);

  const { data: alarm } = useQuery({
    queryKey: ['alarm'],
    queryFn: async () => {
      const alarms = await base44.entities.Alarm.list('-created_date', 1);
      return alarms[0] || null;
    }
  });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let h = now.getHours();
      const m = now.getMinutes().toString().padStart(2, '0');
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      setCurrentTime(`${h}:${m} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const pulseInterval = setInterval(() => {
      setPulsing(p => !p);
    }, 800);
    return () => clearInterval(pulseInterval);
  }, []);

  const reportMutation = useMutation({
    mutationFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const wakeTime = alarm?.alarm_time || '07:00';
      const duration = calcDurationHours(bedtime, wakeTime);

      await base44.entities.SleepLog.create({
        date: today,
        bedtime: bedtime,
        wake_time: wakeTime,
        quality: quality,
        duration_hours: parseFloat(duration.toFixed(2))
      });

      if (alarm) {
        await base44.entities.Alarm.update(alarm.id, {
          last_triggered_date: today
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleepLogs'] });
      queryClient.invalidateQueries({ queryKey: ['alarm'] });
      navigate(createPageUrl('Dashboard'));
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (quality < 1) return;
    reportMutation.mutate();
  };

  const formatTimeDisplay = (timeStr) => {
    const [h, m] = timeStr.split(':');
    const hourNum = parseInt(h);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    return { hour: hour12.toString().padStart(2, '0'), min: m, ampm };
  };

  const bedDisplay = formatTimeDisplay(bedtime);

  return (
    <div className="alarm-immersive fixed inset-0 bg-[#0a0f1a] z-50 overflow-y-auto">
      <div className={`absolute inset-0 bg-gradient-to-b from-indigo-600/20 to-transparent transition-opacity duration-800 ${
        pulsing ? 'opacity-100' : 'opacity-30'
      }`} />

      <div className="relative z-10 max-w-lg mx-auto px-4 min-h-screen flex flex-col justify-center pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        {/* Alarm Ringing Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex p-5 rounded-full bg-indigo-500/20 mb-6 transition-transform duration-800 ${
            pulsing ? 'scale-110' : 'scale-90'
          }`}>
            <Bell className="w-10 h-10 text-indigo-400" strokeWidth={1.5} />
          </div>
          <h1 className="text-5xl font-extralight text-white mb-2">{currentTime}</h1>
          <p className="text-slate-400 text-sm">Good morning! Report your sleep to dismiss the alarm.</p>
        </div>

        {/* Sleep Report Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Bedtime Input */}
          <div className="bg-[#0f172a]/70 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_48px_-32px_rgba(0,0,0,0.9)]">
            <label className="text-slate-400 text-sm">What time did you go to bed?</label>
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="flex flex-col items-center">
                <button type="button" onClick={() => {
                  const [h, m] = bedtime.split(':');
                  const newH = (parseInt(h) + 1) % 24;
                  setBedtime(`${newH.toString().padStart(2, '0')}:${m}`);
                }} className="p-1 text-slate-500 hover:text-indigo-400 transition-colors">
                  <span className="text-lg">↑</span>
                </button>
                <span className="text-2xl font-extralight text-white w-10 text-center">{bedDisplay.hour}</span>
                <button type="button" onClick={() => {
                  const [h, m] = bedtime.split(':');
                  const newH = (parseInt(h) - 1 + 24) % 24;
                  setBedtime(`${newH.toString().padStart(2, '0')}:${m}`);
                }} className="p-1 text-slate-500 hover:text-indigo-400 transition-colors">
                  <span className="text-lg">↓</span>
                </button>
              </div>
              <span className="text-xl font-extralight text-slate-500">:</span>
              <div className="flex flex-col items-center">
                <button type="button" onClick={() => {
                  const [h, m] = bedtime.split(':');
                  const newM = (parseInt(m) + 5) % 60;
                  setBedtime(`${h}:${newM.toString().padStart(2, '0')}`);
                }} className="p-1 text-slate-500 hover:text-indigo-400 transition-colors">
                  <span className="text-lg">↑</span>
                </button>
                <span className="text-2xl font-extralight text-white w-10 text-center">{bedDisplay.min}</span>
                <button type="button" onClick={() => {
                  const [h, m] = bedtime.split(':');
                  const newM = (parseInt(m) - 5 + 60) % 60;
                  setBedtime(`${h}:${newM.toString().padStart(2, '0')}`);
                }} className="p-1 text-slate-500 hover:text-indigo-400 transition-colors">
                  <span className="text-lg">↓</span>
                </button>
              </div>
              <span className="ml-2 text-sm text-indigo-400 font-medium">{bedDisplay.ampm}</span>
            </div>
          </div>

          {/* Quality Selector */}
          <div className="bg-[#0f172a]/70 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_48px_-32px_rgba(0,0,0,0.9)]">
            <label className="text-slate-400 text-sm">How was your sleep quality?</label>
            <div className="flex items-center justify-center gap-3 py-4">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setQuality(rating)}
                  className={`p-2 rounded-xl transition-all duration-300 ${
                    quality >= rating ? 'text-amber-400 scale-110' : 'text-slate-600 hover:text-slate-400'
                  }`}
                >
                  <Star className={`w-7 h-7 ${quality >= rating ? 'fill-amber-400' : ''}`} strokeWidth={1.5} />
                </button>
              ))}
            </div>
            <p className={`text-center text-sm transition-all ${quality ? 'text-amber-400' : 'text-slate-600'}`}>
              {quality ? QUALITY_LABELS[quality] : 'Tap to rate'}
            </p>
          </div>

          {/* Dismiss Button */}
          <button
            type="submit"
            disabled={quality < 1 || reportMutation.isPending}
            className="btn-liquid w-full py-4 rounded-2xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {reportMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Check className="w-5 h-5" /> Report Sleep & Dismiss
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
