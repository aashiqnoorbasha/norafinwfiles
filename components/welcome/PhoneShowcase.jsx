import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import PhoneFrame from './PhoneFrame';
import PhoneHomeScreen from './PhoneHomeScreen';
import PhoneInsightsScreen from './PhoneInsightsScreen';

const PHONE_ITEM = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

/** Two real screens from Nora, held in quiet device frames. */
export default function PhoneShowcase() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[118%] w-[104%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] blur-2xl"
        style={{ background: 'radial-gradient(closest-side, hsl(var(--sage) / 0.45), transparent)' }}
      />
      <motion.div
        className="flex items-start justify-center gap-3 sm:gap-5"
        initial={reduce ? false : 'hidden'}
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } } }}
      >
        <motion.div className="w-[47%] -rotate-[4deg]" variants={PHONE_ITEM}>
          <PhoneFrame className="w-full">
            <PhoneHomeScreen />
          </PhoneFrame>
        </motion.div>
        <motion.div className="mt-10 w-[47%] rotate-[3deg]" variants={PHONE_ITEM}>
          <PhoneFrame className="w-full">
            <PhoneInsightsScreen />
          </PhoneFrame>
        </motion.div>
      </motion.div>
    </div>
  );
}
