import React from 'react';
import { ArrowRight } from 'lucide-react';
import NoraMark from './NoraMark';
import Reveal from './Reveal';
import { base44 } from '@/api/base44Client';

export default function WelcomeFooter() {
  const signIn = () => base44.auth.redirectToLogin(window.location.href);

  return (
    <footer id="download" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-12 lg:px-10">
      <Reveal className="rounded-[2rem] bg-forest px-7 py-12 text-center sm:px-14 sm:py-16">
        <p className="eyebrow text-ivory/60">Begin where you are</p>
        <h2 className="mx-auto mt-4 max-w-lg font-display text-3xl leading-tight text-ivory sm:text-4xl">
          A calmer morning starts tonight.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ivory/70">
          Explore Nora with sample data, or open your own space when you are ready.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="/demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-6 py-3 text-sm font-medium text-forest transition-transform hover:scale-[1.02] active:scale-[0.99]"
          >
            Explore Nora
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
          </a>
          <button
            type="button"
            onClick={signIn}
            className="inline-flex items-center gap-1.5 rounded-full border border-ivory/30 px-6 py-3 text-sm text-ivory transition-colors hover:bg-ivory/10"
          >
            Get Started
          </button>
        </div>
        <p className="mt-6 text-[11px] text-ivory/50">
          Nora runs in your browser today. Native apps are on the way.
        </p>
      </Reveal>

      <Reveal
        delay={0.08}
        className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-snoozely-border pt-8 text-xs text-snoozely-muted sm:flex-row"
      >
        <a href="/" className="flex items-center gap-2 text-forest">
          <NoraMark className="h-5 w-5" />
          <span className="font-display text-base text-charcoal">Nora</span>
        </a>
        <nav className="flex items-center gap-6">
          <a href="#about" className="transition-colors hover:text-charcoal">About</a>
          <a href="#features" className="transition-colors hover:text-charcoal">Features</a>
          <a href="/demo" className="transition-colors hover:text-charcoal">Demo</a>
        </nav>
        <p>© 2026 Nora · Demo screens use sample data.</p>
      </Reveal>
    </footer>
  );
}
