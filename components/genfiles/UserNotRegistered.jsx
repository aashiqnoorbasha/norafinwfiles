import React from 'react';
import { ArrowLeft, Sprout } from 'lucide-react';
import NoraMark from '@/components/welcome/NoraMark';

const UserNotRegisteredError = () => {
  return (
    <div className="app-canvas flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <NoraMark className="h-10 w-10 text-forest" />
      <p className="mt-4 font-display text-2xl text-snoozely-text">Access Restricted</p>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-snoozely-muted">
        You are not registered to use this application. Please contact the app administrator to
        request access.
      </p>

      <div className="mt-8 w-full max-w-sm rounded-2xl border border-snoozely-border bg-ivory p-5 text-left">
        <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-snoozely-muted-soft">
          <Sprout className="h-3.5 w-3.5 text-olive" strokeWidth={1.7} />
          If you believe this is a mistake
        </p>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-snoozely-muted">
          <li>Verify you are signed in with the correct account.</li>
          <li>Ask the app administrator for access.</li>
          <li>Sign out and back in again.</li>
        </ul>
      </div>

      <a
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full border border-snoozely-border px-5 py-2.5 text-sm text-snoozely-text"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.7} />
        Back to Nora
      </a>
    </div>
  );
};

export default UserNotRegisteredError;
