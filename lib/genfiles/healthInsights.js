import { MEALS, averageSteps, formatNumber } from '@/lib/health';

const GENERAL = [
  {
    id: 'hydration',
    icon: 'droplet',
    title: 'Stay hydrated',
    message: 'Keep water within reach through the day. A glass with each meal is an easy rhythm to keep.',
  },
  {
    id: 'variety',
    icon: 'leaf',
    title: 'Add some variety',
    message: 'Try one new fruit, vegetable or grain this week. Small changes add up over time.',
  },
  {
    id: 'sitting',
    icon: 'footprints',
    title: 'Break up long sitting',
    message: 'A short two-minute walk every hour keeps your movement steady without a workout.',
  },
  {
    id: 'bedtime',
    icon: 'moon',
    title: 'Keep a steady bedtime',
    message: 'A consistent sleep and wake time supports your energy through the day.',
  },
];

export function buildHealthInsights({ todaySteps = 0, stepGoal = 0, weekMap = {}, week = [], foodToday = [] }) {
  const insights = [];
  const loggedDays = week.filter((date) => weekMap[date] > 0).length;
  const average = averageSteps(weekMap, week);
  const mealsToday = MEALS.filter((meal) => foodToday.some((entry) => entry.meal === meal.key)).length;

  if (!todaySteps) {
    insights.push({
      id: 'steps-empty',
      icon: 'footprints',
      personal: true,
      title: 'No steps logged today',
      message: 'Add today\'s steps and Nora will start showing your movement patterns this week.',
    });
  } else if (stepGoal > 0 && todaySteps >= stepGoal) {
    insights.push({
      id: 'steps-hit',
      icon: 'footprints',
      personal: true,
      title: 'Step goal reached',
      message: `You are at ${formatNumber(todaySteps)} steps today. Anything more is a bonus.`,
    });
  } else if (stepGoal > 0 && todaySteps < stepGoal * 0.5) {
    insights.push({
      id: 'steps-behind',
      icon: 'footprints',
      personal: true,
      title: 'A short walk could help',
      message: `You are ${formatNumber(stepGoal - todaySteps)} steps from today\'s goal. Ten minutes of walking covers roughly a thousand.`,
    });
  }

  if (loggedDays >= 4 && stepGoal > 0 && average < stepGoal * 0.8) {
    insights.push({
      id: 'week-under',
      icon: 'footprints',
      personal: true,
      title: 'Your week is a little under your goal',
      message: `You are averaging ${formatNumber(average)} steps across ${loggedDays} logged days. A couple of longer walks would close the gap.`,
    });
  }

  if (!foodToday.length) {
    insights.push({
      id: 'food-empty',
      icon: 'utensils',
      personal: true,
      title: 'Nothing logged for food yet',
      message: 'Log what you eat today to see calories and macros build up in one place.',
    });
  } else if (mealsToday < 3) {
    insights.push({
      id: 'food-partial',
      icon: 'utensils',
      personal: true,
      title: `${mealsToday} of 4 meals logged`,
      message: 'Logging each meal keeps your daily nutrition summary complete.',
    });
  }

  for (const suggestion of GENERAL) {
    if (insights.length >= 3) break;
    insights.push({ ...suggestion, personal: false });
  }

  return insights.slice(0, 3);
}
