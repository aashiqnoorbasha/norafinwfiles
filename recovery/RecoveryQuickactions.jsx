import React from 'react';
import { Coffee, Leaf, Wind, Waves } from 'lucide-react';

const ACTIONS = [
  { key: 'nap', label: 'Nap', Icon: Coffee },
  { key: 'mindfulness', label: 'Mindfulness', Icon: Wind },
  { key: 'breathe', label: 'Breathe', Icon: Waves },
  { key: 'break', label: 'Break', Icon: Leaf },
];

export default function RecoveryQuickActions({ onSelect }) {
  return (
    <section aria-label="Log a recovery moment">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ACTIONS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            className="glass-interactive flex min-h-[4.5rem] flex-col items-start gap-2 rounded-2xl px-4 py-3.5 text-left"
          >
            <Icon className="h-[18px] w-[18px] text-forest" strokeWidth={1.6} aria-hidden="true" />
            <span className="text-[13px] font-medium text-snoozely-text">{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
