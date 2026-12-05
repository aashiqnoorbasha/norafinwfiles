import React from 'react';
import { ArrowUpRight, Leaf } from 'lucide-react';
import { base44 } from '@/api/base44Client';

/**
 * Sits above the whole demo so a visitor always knows the data is a sample
 * and can leave for the welcome page or a real account at any time.
 */
export default function DemoBanner() {
  const start = () => base44.auth.redirectToLogin('/');

  return (
    <div className="fixed inset-x-0 top-0 z-[60] border-b border-snoozely-border bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-9 max-w-5xl items-center justify-between gap-3 px-4 text-[11px]">
        <div className="flex min-w-0 items-center gap-2 text-snoozely-muted">
          <Leaf className="h-3 w-3 shrink-0 text-forest" strokeWidth={1.8} />
          <span className="truncate">
            <span className="font-medium text-charcoal">Demo mode</span>
            <span className="mx-1.5 text-snoozely-border">|</span>
            Sample data, held in this browser only
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <a href="/" className="text-snoozely-muted transition-colors hover:text-charcoal">
            Exit demo
          </a>
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-[11px] font-medium text-ivory"
          >
            Get started
            <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
