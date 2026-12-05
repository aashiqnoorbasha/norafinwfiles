import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { MEALS, entriesForMeal, formatNumber, goalProgress, nutritionTotals } from '@/lib/health';

const MACROS = [
  { key: 'protein', label: 'Protein' },
  { key: 'carbs', label: 'Carbs' },
  { key: 'fat', label: 'Fat' },
];

export default function FoodSummaryCard({ entries = [], goals, onAdjustGoals }) {
  const [expanded, setExpanded] = useState(false);
  const totals = nutritionTotals(entries);
  const calorieGoal = goals?.calories || 0;
  const caloriePercent = goalProgress(totals.calories, calorieGoal);
  const remaining = Math.round(calorieGoal - totals.calories);

  return (
    <article className="glass-primary rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-light text-snoozely-text">Nutrition today</h2>
        <div className="flex items-center gap-3">
          <button
            onClick={onAdjustGoals}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-[13px] text-snoozely-muted font-medium"
          >
            Adjust
          </button>
          <Link
            to="/meal-scan"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-[13px] text-indigo-400 font-medium"
          >
            Scan
          </Link>
          <Link
            to="/food"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-[13px] text-indigo-400 font-medium"
          >
            Open
          </Link>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="flex items-end gap-1.5">
          <span className="text-3xl font-light tabular-nums text-snoozely-text">
            {formatNumber(totals.calories)}
          </span>
          <span className="text-xs text-snoozely-muted pb-1.5">/ {formatNumber(calorieGoal)} kcal</span>
        </div>
        <span
          className={`text-[11px] pb-1.5 tabular-nums ${
            remaining >= 0 ? 'text-snoozely-muted' : 'text-amber-400'
          }`}
        >
          {remaining >= 0 ? `${formatNumber(remaining)} left` : `${formatNumber(Math.abs(remaining))} over`}
        </span>
      </div>

      <div className="mt-2 h-1.5 rounded-full bg-snoozely-muted/15 overflow-hidden">
        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${caloriePercent}%` }} />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {MACROS.map((macro) => {
          const value = Math.round(totals[macro.key]);
          const goal = goals?.[macro.key] || 0;
          return (
            <div key={macro.key} className="rounded-xl bg-snoozely-muted/10 px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-snoozely-muted">{macro.label}</p>
              <p className="mt-1 text-sm text-snoozely-text tabular-nums font-light">
                {value}
                <span className="text-[11px] text-snoozely-muted"> / {formatNumber(goal)} g</span>
              </p>
              <div className="mt-2 h-1 rounded-full bg-snoozely-muted/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-400/80"
                  style={{ width: `${goalProgress(value, goal)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {entries.length === 0 && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-snoozely-muted/10 px-3 py-2.5">
          <p className="text-[11px] text-snoozely-muted font-light">Nothing logged yet today.</p>
          <Link
            to="/food"
            className="btn-glass inline-flex min-h-11 items-center px-3 rounded-lg text-[13px] font-medium flex-none"
          >
            Log food
          </Link>
        </div>
      )}

      <button
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="mt-2 flex min-h-11 items-center gap-1.5 text-[13px] text-snoozely-muted"
      >
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          strokeWidth={2}
        />
        {expanded ? 'Hide meal breakdown' : 'Show meal breakdown'}
      </button>

      {expanded && (
        <ul className="mt-3 space-y-2 border-t border-snoozely-border/60 pt-3">
          {MEALS.map((meal) => {
            const mealEntries = entriesForMeal(entries, meal.key);
            const mealTotals = nutritionTotals(mealEntries);
            return (
              <li key={meal.key} className="flex items-center justify-between text-xs">
                <span className="text-snoozely-muted font-light">
                  {meal.label} · {mealEntries.length} item{mealEntries.length === 1 ? '' : 's'}
                </span>
                <span className="text-snoozely-text tabular-nums">
                  {mealEntries.length ? `${formatNumber(mealTotals.calories)} kcal` : '—'}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-3 text-[10px] text-snoozely-muted font-light leading-relaxed">
        Manual entries are your values. Photo scans are Nora's estimates.
      </p>
    </article>
  );
}
