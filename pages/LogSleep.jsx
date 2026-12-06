import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { ChevronLeft } from 'lucide-react';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import { useVoiceSleepCapture } from '@/hooks/useVoiceSleepCapture';
import { calcDurationHours } from '@/lib/sleepTime';
import VoiceLogHero from '@/components/sleep/log/VoiceLogHero';
import SleepReview from '@/components/sleep/log/SleepReview';
import SleepConfirm from '@/components/sleep/log/SleepConfirm';
import ManualLogSheet from '@/components/sleep/log/ManualLogSheet';

const normalize = (res) => ({
  date: res.date || format(new Date(), 'yyyy-MM-dd'),
  bedtime: res.bedtime || '23:00',
  fell_asleep_time: res.fell_asleep_time || null,
  wake_time: res.wake_time || '07:00',
  quality: (res.quality >= 1 && res.quality <= 5) ? res.quality : 3,
  mood: res.mood || '',
  factors: Array.isArray(res.factors) ? res.factors : [],
  notes: res.notes || '',
  low_confidence: Array.isArray(res.low_confidence) ? res.low_confidence : []
});

export default function LogSleep() {
  useAlarmChecker();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState('hero'); // hero | review | confirm
  const [data, setData] = useState(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const { status, error, capture, stop } = useVoiceSleepCapture();

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      const start = payload.fell_asleep_time || payload.bedtime;
      const duration = calcDurationHours(start, payload.wake_time);
      return base44.entities.SleepLog.create({
        date: payload.date,
        bedtime: payload.bedtime,
        wake_time: payload.wake_time,
        fell_asleep_time: payload.fell_asleep_time || null,
        quality: payload.quality,
        duration_hours: parseFloat(duration.toFixed(2)),
        mood: payload.mood || null,
        factors: payload.factors || [],
        notes: payload.notes || ''
      });
    },
    onSuccess: () => {
      setSaved(true);
      setManualOpen(false);
      queryClient.invalidateQueries({ queryKey: ['sleepLogs'] });
      setTimeout(() => navigate(createPageUrl('Dashboard')), 900);
    }
  });

  const handleCaptured = (res) => {
    setData(normalize(res));
    setStep('review');
  };

  return (
    <div className="space-y-6">
      {(step === 'review' || step === 'confirm') && (
        <button
          type="button"
          onClick={() => setStep(step === 'confirm' ? 'review' : 'hero')}
          className="flex items-center gap-1 text-snoozely-muted hover:text-snoozely-text text-sm font-light transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          {step === 'confirm' ? 'Review' : 'Retake'}
        </button>
      )}

      {step === 'hero' && (
        <VoiceLogHero
          status={status}
          error={error}
          onSpeak={() => capture(handleCaptured)}
          onStop={stop}
          onManual={() => setManualOpen(true)}
        />
      )}

      {step === 'review' && data && (
        <SleepReview data={data} onChange={setData} onContinue={() => setStep('confirm')} />
      )}

      {step === 'confirm' && data && (
        <SleepConfirm
          data={data}
          saving={saveMutation.isPending}
          saved={saved}
          onSave={() => saveMutation.mutate(data)}
          onEdit={() => setStep('review')}
        />
      )}

      <ManualLogSheet
        open={manualOpen}
        onOpenChange={setManualOpen}
        onSave={(payload) => saveMutation.mutate(payload)}
        saving={saveMutation.isPending}
        saved={saved}
      />
    </div>
  );
}
