import React from 'react';
import { format } from 'date-fns';

export default function RecoveryHeader({ loggedCount = 0 }) {
  const status = loggedCount > 0
    ? `${loggedCount} moment${loggedCount === 1 ? '' : 's'} logged today`
    : 'Nothing logged yet today';

  return (
    <header className="pt-1">
      <p className="eyebrow">Daily care</p>
      <div className="mt-2 flex items-end justify-between gap-4">
        <h1 className="font-display text-[34px] font-medium leading-none tracking-[-0.02em] text-snoozely-text">
          Recovery
        </h1>
        <span className="pb-1 text-[13px] tabular-nums text-snoozely-muted">
          {format(new Date(), 'EEEE, MMM d')}
        </span>
      </div>
      <p className="mt-2.5 max-w-sm text-[13.5px] leading-relaxed text-snoozely-muted">
        Small habits that help you feel your best.
      </p>
      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-snoozely-border bg-snoozely-card/70 px-3 py-1.5">
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${loggedCount > 0 ? 'bg-forest' : 'bg-sage'}`}
        />
        <span className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-snoozely-muted">
          {status}
        </span>
      </div>
    </header>
  );
}
