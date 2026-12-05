import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];

function Gradient({ id }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="hsl(238 84% 78%)" />
        <stop offset="100%" stopColor="hsl(262 86% 64%)" />
      </linearGradient>
    </defs>
  );
}

function MoonShape() {
  return (
    <svg viewBox="0 0 100 100" className="w-28 h-28" aria-hidden="true">
      <Gradient id="tutMoon" />
      <motion.path
        d="M58 6a44 44 0 1 0 0 88 36 36 0 1 1 0-88Z"
        fill="url(#tutMoon)"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
        style={{ transformOrigin: '50px 50px' }}
      />
      <motion.circle
        cx="78"
        cy="26"
        r="2.5"
        fill="hsl(238 84% 80%)"
        animate={{ opacity: [0.3, 0.9, 0.3] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

function MicShape() {
  return (
    <svg viewBox="0 0 100 100" className="w-28 h-28" aria-hidden="true">
      <Gradient id="tutMic" />
      <motion.circle
        cx="50"
        cy="44"
        r="26"
        fill="none"
        stroke="hsl(238 84% 70% / 0.3)"
        strokeWidth="1.5"
        animate={{ opacity: [0.5, 0.12, 0.5], scale: [0.94, 1.14, 0.94] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '50px 44px' }}
      />
      <motion.rect
        x="37"
        y="10"
        width="26"
        height="44"
        rx="13"
        fill="url(#tutMic)"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
      />
      <path d="M26 46a24 24 0 0 0 48 0" fill="none" stroke="hsl(var(--snz-muted))" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
      <path d="M50 70v14" stroke="hsl(var(--snz-muted))" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
      <path d="M36 88h28" stroke="hsl(var(--snz-muted))" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

function CardShape() {
  return (
    <svg viewBox="0 0 100 100" className="w-28 h-28" aria-hidden="true">
      <Gradient id="tutCard" />
      <motion.g
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <rect x="10" y="26" width="80" height="48" rx="14" fill="hsl(238 84% 70% / 0.12)" stroke="hsl(238 84% 70% / 0.32)" strokeWidth="1.5" />
        <rect x="22" y="40" width="26" height="6" rx="3" fill="hsl(238 84% 70% / 0.75)" />
        <rect x="22" y="54" width="40" height="6" rx="3" fill="hsl(238 84% 70% / 0.34)" />
        <circle cx="74" cy="43" r="6.5" fill="url(#tutCard)" />
      </motion.g>
    </svg>
  );
}

function ChartShape() {
  const bars = [
    { h: 26, o: 0.4 },
    { h: 42, o: 0.6 },
    { h: 32, o: 0.45 },
    { h: 56, o: 0.9 },
  ];
  return (
    <svg viewBox="0 0 100 100" className="w-28 h-28" aria-hidden="true">
      <Gradient id="tutChart" />
      {bars.map((bar, i) => (
        <motion.rect
          key={i}
          x={18 + i * 17}
          y={76 - bar.h}
          width="11"
          height={bar.h}
          rx="5.5"
          fill="url(#tutChart)"
          opacity={bar.o}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.6, delay: 0.07 * i, ease: EASE }}
          style={{ transformOrigin: `${23 + i * 17}px 76px` }}
        />
      ))}
      <path d="M12 78h76" stroke="hsl(var(--snz-muted))" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

function DoneShape() {
  return (
    <div className="relative w-28 h-28 grid place-items-center">
      <div className="absolute inset-2 rounded-full bg-indigo-500/12 blur-2xl" />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative w-20 h-20 rounded-full grid place-items-center"
        style={{ backgroundImage: 'linear-gradient(160deg, hsl(96 22% 62%), hsl(153 31% 24%))' }}
      >
        <Check className="w-9 h-9 text-ivory" strokeWidth={2.2} />
      </motion.div>
    </div>
  );
}

const SHAPES = {
  moon: MoonShape,
  mic: MicShape,
  card: CardShape,
  chart: ChartShape,
  done: DoneShape,
};

export default function TutorialShape({ name }) {
  const Shape = SHAPES[name] || MoonShape;
  return <Shape />;
}
