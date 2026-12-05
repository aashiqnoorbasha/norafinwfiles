import React from 'react';

const TABS = [
  { value: 'naps', label: 'Naps' },
  { value: 'mindfulness', label: 'Mindfulness' },
  { value: 'breaks', label: 'Breaks' },
  { value: 'insights', label: 'Insights' },
];

export default function RecoveryTabs({ value, onChange }) {
  return (
    <div className="segmented" role="tablist" aria-label="Recovery sections">
      {TABS.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`segment min-h-11 ${active ? 'segment-active' : ''}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
