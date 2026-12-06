import { format } from 'date-fns';
import { base44 } from '@/api/base44Client';

export const DEFAULT_WATER_GOAL = 2000;
export const WATER_QUICK_ADDS = [250, 500];
export const WATER_GOAL_EVENT = 'nora:water-goal';

export function waterGoal(profile) {
  return Number(profile?.water_goal_ml) || DEFAULT_WATER_GOAL;
}

export function waterTotal(logs = []) {
  return logs.reduce((sum, log) => sum + (Number(log.amount_ml) || 0), 0);
}

export function formatWater(ml) {
  const value = Math.round(Number(ml) || 0);
  if (value < 1000) return `${value} ml`;
  const litres = value / 1000;
  return `${litres % 1 === 0 ? litres : litres.toFixed(1)} L`;
}

export function announceWaterGoal(detail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(WATER_GOAL_EVENT, { detail }));
}

// Adds a drink to today and reports where the day stands against the goal.
// Every drink that leaves the day at or past the goal raises the notice,
// carrying the running total.
export async function logWater({ amount_ml, source = 'manual' }) {
  const amount = Math.round(Number(amount_ml) || 0);
  if (amount <= 0) return null;

  const date = format(new Date(), 'yyyy-MM-dd');

  await base44.entities.WaterLog.create({ date, amount_ml: amount, source });

  const [logs, profiles] = await Promise.all([
    base44.entities.WaterLog.filter({ date }),
    base44.entities.HealthProfile.list('-created_date', 1),
  ]);

  const total = waterTotal(logs);
  const goal = waterGoal(profiles?.[0]);
  const reachedGoal = total >= goal;

  const detail = { amount, total, goal, reachedGoal, date };
  if (reachedGoal) announceWaterGoal(detail);

  return detail;
}
