import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, Check, Footprints, Loader2, Sparkles, Utensils } from 'lucide-react';

const SLIDES = [
  {
    Icon: Sparkles,
    eyebrow: 'Nora Health',
    title: 'Nora Health',
    lead: 'Your health. Your habits. Your progress.',
    body: 'Take a more thoughtful approach to your everyday health.',
  },
  {
    Icon: Footprints,
    eyebrow: 'Activity',
    title: 'Understand your activity',
    lead: 'Movement, made visible.',
    body: 'See how much you move throughout the day and build awareness of your activity patterns.',
  },
  {
    Icon: Utensils,
    eyebrow: 'Nutrition',
    title: 'Food and nutrition',
    lead: 'Eat with a little more intention.',
    body: 'Develop healthier eating habits and understand your daily nutrition.',
  },
  {
    Icon: Activity,
    eyebrow: 'Guidance',
    title: 'Personalized guidance',
    lead: 'Practical, never preachy.',
    body: 'Get practical suggestions based on your activity, habits, and wellness goals.',
  },
  {
    Icon: Check,
    eyebrow: 'Ready',
    title: 'Your journey starts here.',
    lead: 'One calm place for the everyday.',
    body: 'Log a meal or add today\'s steps. Nora builds the picture from there.',
  },
];

const EASE = [0.22, 1, 0.36, 1];

export default function HealthWelcome({ onComplete, saving }) {
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];
  const isLast = step === SLIDES.length - 1;
  const Icon = slide.Icon;

  return (
    <div className="min-h-[76vh] flex flex-col justify-center py-6">
      <div className="flex items-center justify-between mb-10">
        <span className="text-[10px] uppercase tracking-[0.2em] text-snoozely-muted">
          {slide.eyebrow}
        </span>
        {!isLast && (
          <button
            onClick={onComplete}
            disabled={saving}
            className="text-xs font-light text-snoozely-muted hover:text-snoozely-text transition-colors"
          >
            Skip
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.42, ease: EASE }}
          className="text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative mx-auto mb-9 w-28 h-28"
          >
            <div className="absolute inset-2 rounded-full bg-indigo-500/12 blur-2xl" />
            <div className="relative w-full h-full rounded-full glass-elevated grid place-items-center">
              <Icon className="w-9 h-9 text-indigo-400" strokeWidth={1.2} />
            </div>
          </motion.div>

          <h1 className="text-[26px] leading-tight font-light tracking-tight text-snoozely-text">
            {slide.title}
          </h1>
          <p className="mt-2 text-sm text-snoozely-text/80 font-light">{slide.lead}</p>
          <p className="mt-4 text-sm leading-relaxed text-snoozely-muted font-light max-w-[19rem] mx-auto">
            {slide.body}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="mt-10 flex items-center justify-center gap-2">
        {SLIDES.map((_, index) => (
          <span
            key={index}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === step ? 'w-6 bg-indigo-500' : 'w-1.5 bg-snoozely-muted/30'
            }`}
          />
        ))}
      </div>

      <button
        onClick={() => (isLast ? onComplete() : setStep((value) => value + 1))}
        disabled={saving}
        className="btn-liquid w-full mt-7 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-70"
      >
        {saving ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isLast ? (
          'Get Started'
        ) : (
          'Continue'
        )}
      </button>
    </div>
  );
}
