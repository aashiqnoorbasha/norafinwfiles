import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Coffee, Leaf, Moon, Utensils, Waves, Wind } from 'lucide-react';
import SheetShell from '@/components/recovery/SheetShell';

const ACTIONS = [
  { label: 'Log sleep', hint: 'Last night or a new entry', Icon: Moon, to: '/LogSleep' },
  { label: 'Log a nap', hint: 'A rest during the day', Icon: Coffee, to: '/recovery?log=nap' },
  { label: 'Mindfulness session', hint: 'Meditation or quiet reflection', Icon: Wind, to: '/recovery?log=mindfulness' },
  { label: 'Breathing exercise', hint: 'A guided minute or two', Icon: Waves, to: '/recovery?log=breathe' },
  { label: 'Recovery break', hint: 'A step away, logged', Icon: Leaf, to: '/recovery?log=break' },
  { label: 'Water & food', hint: 'Hydration and meals', Icon: Utensils, to: '/food' },
];

export default function LogActionSheet({ open, onOpenChange }) {
  const navigate = useNavigate();

  const go = (to) => {
    onOpenChange(false);
    navigate(to);
  };

  return (
    <SheetShell
      open={open}
      onOpenChange={onOpenChange}
      title="Log something"
      description="Add a moment to today."
    >
      <div className="divide-y divide-snoozely-border/70">
        {ACTIONS.map(({ label, hint, Icon, to }) => (
          <button
            key={label}
            type="button"
            onClick={() => go(to)}
            className="flex min-h-[3.75rem] w-full items-center gap-3 py-3 text-left transition-colors hover:bg-snoozely-card-soft/60"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-sage/20 text-forest">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-medium text-snoozely-text">{label}</span>
              <span className="block text-[12px] text-snoozely-muted">{hint}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-snoozely-muted-soft" aria-hidden="true" />
          </button>
        ))}
      </div>
    </SheetShell>
  );
}
