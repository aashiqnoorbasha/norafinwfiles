import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { SLEEP_TUTORIAL_EVENT, hasSeenSleepTutorial, markSleepTutorialSeen } from '@/lib/sleepTutorial';
import TutorialShape from '@/components/tutorial/TutorialShapes';

const STEPS = [
  {
    shape: 'moon',
    title: 'A calmer way to track sleep',
    body: 'One short check-in each morning. Nora works out the rest for you.',
  },
  {
    shape: 'mic',
    title: 'Just say how you slept',
    body: 'Tap the mic and speak naturally. "Bed at eleven, up at seven, slept well."',
  },
  {
    shape: 'card',
    title: 'Review in a glance',
    body: 'Bedtime, wake time and quality are filled in. Nudge anything, then save.',
  },
  {
    shape: 'chart',
    title: 'See your patterns',
    body: 'Your nights become trends: duration, quality and consistency, with one gentle tip.',
  },
  {
    shape: 'done',
    title: "You're ready",
    body: 'Log tonight and Nora starts learning your rhythm. Replay this anytime in Settings.',
  },
];

export default function SleepTutorial() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const userIdRef = useRef(null);
  const timerRef = useRef(null);
  const shownRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    base44.auth.me()
      .then((user) => {
        if (!mounted) return;
        userIdRef.current = user?.id || user?.email || null;
        // The account is the source of truth so it never reopens on a new session.
        if (user?.sleep_tutorial_seen === true) {
          markSleepTutorialSeen(userIdRef.current);
          return;
        }
        if (hasSeenSleepTutorial(userIdRef.current)) {
          base44.auth.updateMe({ sleep_tutorial_seen: true }).catch(() => {});
          return;
        }
        timerRef.current = setTimeout(() => {
          if (mounted && !shownRef.current) {
            shownRef.current = true;
            setOpen(true);
          }
        }, 700);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const handler = () => {
      setStep(0);
      setOpen(true);
    };
    window.addEventListener(SLEEP_TUTORIAL_EVENT, handler);
    return () => window.removeEventListener(SLEEP_TUTORIAL_EVENT, handler);
  }, []);

  const finish = () => {
    setOpen(false);
    markSleepTutorialSeen(userIdRef.current);
    base44.auth.updateMe({ sleep_tutorial_seen: true }).catch(() => {});
  };

  const advance = () => {
    if (step === STEPS.length - 1) {
      finish();
    } else {
      setStep((s) => s + 1);
    }
  };

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center px-4 pb-8 sm:pb-0"
        >
          <div
            className="absolute inset-0 bg-snoozely-bg/70 backdrop-blur-2xl"
            onClick={finish}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Sleep tutorial"
            initial={{ y: 26, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 18, opacity: 0, scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="glass-modal relative w-full max-w-sm rounded-[28px] px-7 pt-5 pb-6"
          >
            <div className="flex items-center justify-between h-6">
              <span className="text-snoozely-muted text-[10px] uppercase tracking-[0.16em]">Sleep basics</span>
              {!isLast && (
                <button
                  onClick={finish}
                  className="text-snoozely-muted text-xs font-light hover:text-snoozely-text transition-colors"
                >
                  Skip
                </button>
              )}
            </div>

            <div className="h-40 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <TutorialShape name={current.shape} />
                </motion.div>
              </AnimatePresence>
            </div>

            <h2 className="text-snoozely-text text-xl font-light tracking-tight text-center">
              {current.title}
            </h2>
            <p className="text-snoozely-muted text-sm font-light leading-relaxed text-center mt-2.5 min-h-[3.75rem] px-1">
              {current.body}
            </p>

            <div className="flex items-center justify-center gap-2 my-5">
              {STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step ? 'w-6 bg-indigo-500' : 'w-1.5 bg-snoozely-muted/30'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={advance}
              className="btn-liquid w-full py-3.5 rounded-2xl text-sm font-medium"
            >
              {isLast ? 'Got it' : 'Continue'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
