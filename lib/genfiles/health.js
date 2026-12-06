import { addDays, format, startOfWeek } from 'date-fns';

export const DEFAULT_STEP_GOAL = 8000;

export const MEALS = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snacks' },
];

export const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DEFAULT_NUTRITION_GOALS = { calories: 2000, protein: 120, carbs: 250, fat: 65 };

export function nutritionGoals(profile) {
  return {
    calories: Number(profile?.calorie_goal) || DEFAULT_NUTRITION_GOALS.calories,
    protein: Number(profile?.protein_goal_g) || DEFAULT_NUTRITION_GOALS.protein,
    carbs: Number(profile?.carbs_goal_g) || DEFAULT_NUTRITION_GOALS.carbs,
    fat: Number(profile?.fat_goal_g) || DEFAULT_NUTRITION_GOALS.fat,
  };
}

export function goalProgress(value, goal) {
  if (!goal) return 0;
  return Math.min(100, Math.round(((Number(value) || 0) / goal) * 100));
}

export function todayKey() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function weekDates(anchor = new Date()) {
  const start = startOfWeek(anchor, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), 'yyyy-MM-dd'));
}

export function stepMap(logs = []) {
  return logs.reduce((acc, log) => {
    if (!log?.date) return acc;
    acc[log.date] = (acc[log.date] || 0) + (Number(log.steps) || 0);
    return acc;
  }, {});
}

export function formatNumber(value) {
  return Math.round(Number(value) || 0).toLocaleString('en-US');
}

export function compactNumber(value) {
  const n = Math.round(Number(value) || 0);
  if (n < 1000) return String(n);
  const thousands = n / 1000;
  return `${thousands % 1 === 0 ? thousands : thousands.toFixed(1)}k`;
}

export function nutritionTotals(entries = []) {
  return entries.reduce(
    (totals, entry) => ({
      calories: totals.calories + (Number(entry.calories) || 0),
      protein: totals.protein + (Number(entry.protein_g) || 0),
      carbs: totals.carbs + (Number(entry.carbs_g) || 0),
      fat: totals.fat + (Number(entry.fat_g) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function entriesForMeal(entries = [], meal) {
  return entries.filter((entry) => entry.meal === meal);
}

export function averageSteps(map = {}, dates = []) {
  const values = dates.map((date) => map[date]).filter((value) => Number(value) > 0);
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}
