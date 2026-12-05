import React from 'react';
import { useNavigate } from 'react-router-dom';
import { parseISO, format, isToday, isYesterday } from 'date-fns';
import { Cookie, Moon, Sun, Sunrise } from 'lucide-react';
import { MEALS, formatNumber } from '@/lib/health';

const MEAL_ICONS = {
  breakfast: Sunrise,
  lunch: Sun,
  dinner: Moon,
  snack: Cookie,
};

function dateLabel(date) {
  if (!date) return '';
  const parsed = parseISO(date);
  if (isToday(parsed)) return 'Today';
  if (isYesterday(parsed)) return 'Yesterday';
  return format(parsed, 'EEE, d MMM');
}

export default function RecentHealth({ entries = [] }) {
  const navigate = useNavigate();
  const recent = [...entries]
    .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)))
    .slice(0, 3);

  return (
    <section>
      <h2 className="text-sm font-light text-snoozely-text mb-3">Recent food</h2>
      {recent.length === 0 ? (
        <div className="glass-subtle rounded-2xl p-4">
          <p className="text-xs text-snoozely-muted font-light">
            Your logged meals will appear here, newest first.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {recent.map((entry) => {
            const meal = MEALS.find((item) => item.key === entry.meal);
            const Icon = MEAL_ICONS[entry.meal] || Cookie;
            return (
              <li key={entry.id}>
                <button
                  onClick={() => navigate('/food')}
                  className="glass-subtle w-full rounded-2xl p-3 flex items-center gap-3 text-left press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  <span className="grid place-items-center w-11 h-11 rounded-xl bg-snoozely-muted/10 text-snoozely-text flex-none">
                    <Icon className="w-4 h-4" strokeWidth={1.6} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-snoozely-text font-light truncate">
                      {entry.name}
                    </span>
                    <span className="block text-[11px] text-snoozely-muted">
                      {meal?.label || 'Meal'} · {dateLabel(entry.date)}
                    </span>
                  </span>
                  <span className="text-xs text-snoozely-muted tabular-nums flex-none">
                    {entry.calories ? `${formatNumber(entry.calories)} kcal` : ''}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
