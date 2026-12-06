import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import NoraMark from './NoraMark';
import { base44 } from '@/api/base44Client';

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'Download', href: '#download' },
];

export default function WelcomeNav() {
  const signIn = () => base44.auth.redirectToLogin(window.location.href);
  const reduce = useReducedMotion();

  return (
    <motion.header
      initial={reduce ? false : { opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 border-b border-snoozely-border/70 bg-cream/85 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 lg:px-10">
        <a href="/" className="flex items-center gap-2.5 text-forest">
          <NoraMark className="h-7 w-7" />
          <span className="font-display text-[26px] font-medium leading-none tracking-[-0.01em] text-charcoal">Nora</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm text-snoozely-muted transition-colors hover:text-charcoal"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={signIn}
            className="hidden rounded-full px-4 py-2 text-sm text-snoozely-muted transition-colors hover:text-charcoal sm:block"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={signIn}
            className="btn-liquid inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
          >
            Get Started
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </motion.header>
  );
}
