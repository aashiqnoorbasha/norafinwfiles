import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Moon, ArrowRight, Check, Loader2, Star } from 'lucide-react';
import BotanicalCorner from '@/components/botanical/Botanical';

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [bedtime, setBedtime] = useState({ h: '10', m: '30', period: 'PM' });
  const [wakeTime, setWakeTime] = useState({ h: '07', m: '00', period: 'AM' });
  const [idealDuration, setIdealDuration] = useState(8);
  const [quality, setQuality] = useState(0);

  const to24h = (t) => {
    let h = parseInt(t.h);
    if (t.period === 'PM' && h !== 12) h += 12;
    if (t.period === 'AM' && h === 12) h = 0;
    return `${h.toString().padStart(2, '0')}:${t.m}`;
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      await base44.auth.updateMe({
        full_name: name,
        onboarding_complete: true
      });
      await base44.entities.SleepGoal.create({
        target_bedtime: to24h(bedtime),
        target_wake_time: to24h(wakeTime),
        ideal_duration_hours: idealDuration,
        enable_reminders: true
      });
      navigate(createPageUrl('Dashboard'));
    } catch (e) {
      setLoading(false);
    }
  };

  const TimeSelector = ({ value, onChange, label }) => (
    <div className="glass-secondary rounded-2xl p-5">
      <label className="text-snoozely-muted text-sm">{label}</label>
      <div className="flex items-center justify-center gap-2 mt-4">
        <div className="flex flex-col items-center">
          <button type="button" onClick={() => onChange({ ...value, h: ((parseInt(value.h) % 12) + 1).toString().padStart(2, '0') })} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <span className="text-lg">↑</span>
          </button>
          <span className="text-2xl font-extralight text-snoozely-text w-10 text-center">{value.h}</span>
          <button type="button" onClick={() => onChange({ ...value, h: (parseInt(value.h) - 1 || 12).toString().padStart(2, '0') })} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <span className="text-lg">↓</span>
          </button>
        </div>
        <span className="text-xl font-extralight text-snoozely-muted">:</span>
        <div className="flex flex-col items-center">
          <button type="button" onClick={() => onChange({ ...value, m: ((parseInt(value.m) + 5) % 60).toString().padStart(2, '0') })} className="p-1 text-snoozely-muted hover:text-indigo-400 transition-colors">
            <span className="text-lg">↑</span>
          </button>
          <span className="text-2xl font-extralight text-snoozely-text w-10 text-center">{value.m}</span>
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

  const steps = [
    // Welcome
    {
      content: (
        <div className="text-center animate-fade-in">
          <div className="inline-flex p-6 rounded-full glass-elevated mb-8">
            <Moon className="w-12 h-12 text-indigo-400" strokeWidth={1.2} />
          </div>
          <h1 className="text-3xl font-extralight text-snoozely-text mb-3">Welcome to Snoozely</h1>
          <p className="text-snoozely-muted text-base leading-relaxed max-w-xs mx-auto">
            Your calm companion for better sleep. Let's set things up in just a few steps.
          </p>
        </div>
      )
    },
    // Name
    {
      content: (
        <div className="animate-fade-in">
          <h1 className="text-2xl font-extralight text-snoozely-text mb-2">What should we call you?</h1>
          <p className="text-snoozely-muted text-sm mb-6">We'll use this to greet you.</p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoFocus
            className="field w-full px-5 py-4 text-snoozely-text text-lg font-light placeholder:text-snoozely-muted/50"
          />
        </div>
      )
    },
    // Sleep Goals
    {
      content: (
        <div className="animate-fade-in space-y-4">
          <div>
            <h1 className="text-2xl font-extralight text-snoozely-text mb-2">Your ideal sleep</h1>
            <p className="text-snoozely-muted text-sm">Set your target schedule for personalized coaching.</p>
          </div>
          <TimeSelector value={bedtime} onChange={setBedtime} label="Target bedtime" />
          <TimeSelector value={wakeTime} onChange={setWakeTime} label="Target wake-up" />
          <div className="glass-secondary rounded-2xl p-5">
            <label className="text-snoozely-muted text-sm">Ideal sleep duration</label>
            <div className="flex items-center justify-center gap-3 mt-3">
              <button onClick={() => setIdealDuration(d => Math.max(5, d - 0.5))} className="p-2 text-snoozely-muted hover:text-indigo-400">−</button>
              <span className="text-3xl font-extralight text-snoozely-text">{idealDuration.toFixed(1)}h</span>
              <button onClick={() => setIdealDuration(d => Math.min(10, d + 0.5))} className="p-2 text-snoozely-muted hover:text-indigo-400">+</button>
            </div>
          </div>
        </div>
      )
    },
    // Done
    {
      content: (
        <div className="text-center animate-fade-in">
          <div className="inline-flex p-6 rounded-full bg-emerald-500/10 mb-8">
            <Check className="w-12 h-12 text-emerald-400" strokeWidth={1.2} />
          </div>
          <h1 className="text-3xl font-extralight text-snoozely-text mb-3">You're all set{name ? `, ${name}` : ''}!</h1>
          <p className="text-snoozely-muted text-base leading-relaxed max-w-xs mx-auto">
            Sweet dreams ahead. Let's start tracking your sleep tonight.
          </p>
        </div>
      )
    }
  ];

  const canProceed = step === 0 || (step === 1 && name.trim().length > 0) || step === 2 || step === 3;
  const isLast = step === steps.length - 1;

  return (
    <div className="relative min-h-screen overflow-hidden app-canvas flex flex-col pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <BotanicalCorner className="absolute -bottom-24 -left-24 h-80 w-80 opacity-40" />
      <BotanicalCorner side="right" className="absolute -right-24 -top-24 h-72 w-72 opacity-25" />
      <div className="relative flex-1 flex flex-col justify-center max-w-lg mx-auto w-full px-6 py-12">
        {steps[step].content}

        <div className="mt-10 space-y-4">
          <button
            onClick={isLast ? handleComplete : () => setStep(s => s + 1)}
            disabled={!canProceed || loading}
            className="btn-liquid w-full py-4 rounded-2xl font-medium disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isLast ? (
              <>Start Tracking</>
            ) : (
              <>Continue <ArrowRight className="w-5 h-5" /></>
            )}
          </button>

          {step > 0 && !isLast && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="w-full py-3 text-snoozely-muted text-sm hover:text-snoozely-text transition-colors"
            >
              Back
            </button>
          )}

          {step === 0 && (
            <button
              onClick={() => navigate(createPageUrl('Dashboard'))}
              className="w-full py-3 text-snoozely-muted text-sm hover:text-snoozely-text transition-colors"
            >
              Skip for now
            </button>
          )}

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-2 pt-4">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-indigo-500' : i < step ? 'w-1.5 bg-indigo-500/50' : 'w-1.5 bg-snoozely-muted/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
