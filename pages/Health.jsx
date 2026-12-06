import React, { useState } from 'react';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { useHealthData } from '@/hooks/useHealthData';
import HealthWelcome from '@/components/health/welcome/HealthWelcome';
import HealthHeader from '@/components/health/HealthHeader';
import DailyOverview from '@/components/health/DailyOverview';
import WeekStepsChart from '@/components/health/WeekStepsChart';
import ActivityHistory from '@/components/health/ActivityHistory';
import FoodSummaryCard from '@/components/health/FoodSummaryCard';
import RecentHealth from '@/components/health/RecentHealth';
import HealthInsights from '@/components/health/HealthInsights';
import AddStepsSheet from '@/components/health/AddStepsSheet';
import StepGoalSheet from '@/components/health/StepGoalSheet';
import NutritionGoalsSheet from '@/components/health/NutritionGoalsSheet';
import PullToRefresh from '@/components/PullToRefresh';
import WaterCard from '@/components/health/WaterCard';
import WaterGoalSheet from '@/components/health/WaterGoalSheet';
import {
  DEFAULT_STEP_GOAL,
  MEALS,
  averageSteps,
  formatNumber,
  nutritionGoals,
  nutritionTotals,
  stepMap,
} from '@/lib/health';
import { buildHealthInsights } from '@/lib/healthInsights';
import { formatWater, waterGoal, waterTotal } from '@/lib/water';

export default function Health() {
  const { profile, stepLogs, foodEntries, waterLogs, today, week, isLoading, saveProfile, saveSteps, addWater, refresh } = useHealthData();
  const [savingIntro, setSavingIntro] = useState(false);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const [nutritionOpen, setNutritionOpen] = useState(false);
  const [waterOpen, setWaterOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  const completeIntro = async () => {
    setSavingIntro(true);
    try {
      await saveProfile({ onboarded: true });
    } finally {
      setSavingIntro(false);
    }
  };

  if (!profile?.onboarded) {
    return <HealthWelcome onComplete={completeIntro} saving={savingIntro} />;
  }

  const stepGoal = Number(profile?.daily_step_goal) || DEFAULT_STEP_GOAL;
  const goals = nutritionGoals(profile);
  const waterGoalValue = waterGoal(profile);
  const waterToday = waterTotal(waterLogs);
  const map = stepMap(stepLogs);
  const todaySteps = map[today] || 0;
  const weekMap = week.reduce((acc, date) => ({ ...acc, [date]: map[date] || 0 }), {});
  const loggedDays = week.filter((date) => weekMap[date] > 0).length;
  const average = averageSteps(map, week);
  const todayFood = foodEntries.filter((entry) => entry.date === today);
  const mealsLogged = MEALS.filter((meal) => todayFood.some((entry) => entry.meal === meal.key)).length;
  const totals = nutritionTotals(todayFood);

  const insights = buildHealthInsights({
    todaySteps,
    stepGoal,
    weekMap,
    week,
    foodToday: todayFood,
  });

  const headline = !todaySteps
    ? 'A calm start to today'
    : stepGoal > 0 && todaySteps >= stepGoal
      ? 'Step goal reached today'
      : `${formatNumber(todaySteps)} steps so far`;

  const notifications = [];
  if (!todaySteps) {
    notifications.push({ id: 'steps', text: 'No steps logged today', meta: 'Add them to keep your week complete' });
  }
  if (mealsLogged < 4) {
    notifications.push({ id: 'food', text: `${mealsLogged} of 4 meals logged`, meta: 'Open Food to fill in the rest' });
  }
  if (loggedDays > 0 && loggedDays < 3) {
    notifications.push({ id: 'week', text: 'Your week is still filling in', meta: 'A few more days builds the trend' });
  }
  if (!waterToday) {
    notifications.push({ id: 'water', text: 'No water logged today', meta: 'Say “Hey Nora, I drank a glass of water”' });
  } else if (waterToday >= waterGoalValue) {
    notifications.push({
      id: 'water',
      text: `Water goal reached · ${formatWater(waterToday)}`,
      meta: `Daily goal ${formatWater(waterGoalValue)}`,
    });
  }

  return (
    <PullToRefresh onRefresh={refresh}>
    <div className="space-y-5 animate-fade-in pb-4">
      <HealthHeader
        dateLabel={format(new Date(), 'EEEE, d MMMM')}
        headline={headline}
        notifications={notifications}
      />

      <DailyOverview
        todaySteps={todaySteps}
        stepGoal={stepGoal}
        average={average}
        loggedDays={loggedDays}
        mealsLogged={mealsLogged}
        foodCalories={totals.calories}
        onAddSteps={() => setStepsOpen(true)}
        onEditGoal={() => setGoalOpen(true)}
      />

      <WaterCard
        total={waterToday}
        goal={waterGoalValue}
        onAdd={addWater}
        onEditGoal={() => setWaterOpen(true)}
      />

      <WeekStepsChart stepMap={map} goal={stepGoal} today={today} />

      <FoodSummaryCard
        entries={todayFood}
        goals={goals}
        onAdjustGoals={() => setNutritionOpen(true)}
      />

      <ActivityHistory logs={stepLogs} goal={stepGoal} />

      <RecentHealth entries={foodEntries} />

      <HealthInsights insights={insights} />

      <AddStepsSheet
        open={stepsOpen}
        onOpenChange={setStepsOpen}
        date={today}
        currentSteps={todaySteps}
        onSave={(steps) => saveSteps(today, steps)}
      />

      <StepGoalSheet
        open={goalOpen}
        onOpenChange={setGoalOpen}
        currentGoal={stepGoal}
        onSave={(goal) => saveProfile({ daily_step_goal: goal })}
      />

      <NutritionGoalsSheet
        open={nutritionOpen}
        onOpenChange={setNutritionOpen}
        goals={goals}
        onSave={(patch) => saveProfile(patch)}
      />

      <WaterGoalSheet
        open={waterOpen}
        onOpenChange={setWaterOpen}
        currentGoal={waterGoalValue}
        onSave={(goal) => saveProfile({ water_goal_ml: goal })}
      />
    </div>
    </PullToRefresh>
  );
}
