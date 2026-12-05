import React from 'react';

export default function GlassToggle({ checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative h-8 w-14 flex-shrink-0 rounded-full border transition-all duration-200 ease-out disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
        checked
          ? 'bg-gradient-to-b from-indigo-500 to-indigo-600 border-indigo-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_-6px_rgba(99,102,241,0.6)]'
          : 'bg-snoozely-muted/20 border-snoozely-border/70 shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]'
      }`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all duration-200 ease-out ${
          checked
            ? 'left-7 shadow-[0_2px_6px_rgba(0,0,0,0.28)]'
            : 'left-1 shadow-[0_1px_3px_rgba(0,0,0,0.22)]'
        }`}
      />
    </button>
  );
}
