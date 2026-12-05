import React from 'react';
import { Link } from 'react-router-dom';
import { Droplets, Footprints, Utensils } from 'lucide-react';
import { useHealthData } from '@/hooks/useHealthData';
import { MEALS, formatNumber, goalProgress, nutritionTotals } from '@/lib/health';
import { formatWater, waterGoal, waterTotal } from '@/lib/water';

/** A single quiet row of today's wellbeing, so the home screen reads as an
 *  overview of the day rather than an analytics panel. */
export default function DailyWellnessStrip() {
  const { profile, stepLogs, foodEntries, waterLogs, today } = useHealthData();

  const steps = stepLogs
    .filter((log) => log.date === today)
    .reduce((sum, log) => sum + (Number(log.steps) || 0), 0);
  const stepGoal = Number(profile?.daily_step_goal) || 0;
  const water = waterTotal(waterLogs);
  const goal = waterGoal(profile);
  const todayFood = foodEntries.filter((entry) => entry.date === today);
  const meals = MEALS.filter((meal) => todayFood.some((entry) => entry.meal === meal.key)).length;
  const calories = Math.round(nutritionTotals(todayFood).calories);

  const cells = [
    {
      to: '/health',
      Icon: Footprints,
      label: 'Steps',
      value: steps ? formatNumber(steps) : '—',
      meta: stepGoal ? `${goalProgress(steps, stepGoal)}% of goal` : 'Add steps',
    },
    {
      to: '/health',
      Icon: Droplets,
      label: 'Water',
      value: water ? formatWater(water) : '—',
      meta: `of ${formatWater(goal)}`,
    },
    {
      to: '/food',
      Icon: Utensils,
      label: 'Meals',
      value: meals ? `${meals} of 4` : '—',
      meta: calories ? `${formatNumber(calories)} kcal` : 'Log a meal',
    },
  ];

  return (
    <section className="grid grid-cols-3 divide-x divide-snoozely-border overflow-hidden rounded-3xl border border-snoozely-border bg-ivory">
      {cells.map(({ to, Icon, label, value, meta }) => (
        <Link
          key={label}
          to={to}
          className="px-3 py-4 transition-colors hover:bg-snoozely-card-soft sm:px-4"
        >
          <span className="flex items-center gap-1.5 text-snoozely-muted-soft">
            <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span className="text-[10px] uppercase tracking-[0.14em]">{label}</span>
          </span>
          <p className="mt-1.5 text-[15px] font-medium leading-none tabular-nums text-snoozely-text">{value}</p>
          <p className="mt-1 truncate text-[11px] text-snoozely-muted">{meta}</p>
        </Link>
      ))}
    </section>
  );
}
