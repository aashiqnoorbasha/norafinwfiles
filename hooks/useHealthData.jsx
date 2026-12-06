import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format, subDays } from 'date-fns';
import { base44 } from '@/api/base44Client';
import { DEFAULT_STEP_GOAL, todayKey, weekDates } from '@/lib/health';
import { logWater } from '@/lib/water';

export function useHealthData() {
  const queryClient = useQueryClient();
  const today = todayKey();
  const week = weekDates();
  const stepsSince = format(subDays(new Date(), 29), 'yyyy-MM-dd');
  const foodSince = week[0];

  const profileQuery = useQuery({
    queryKey: ['healthProfile'],
    queryFn: async () => {
      const rows = await base44.entities.HealthProfile.list('-created_date', 1);
      return rows[0] ?? null;
    },
  });

  const stepsQuery = useQuery({
    queryKey: ['stepLogs', stepsSince],
    queryFn: () => base44.entities.StepLog.filter({ date: { $gte: stepsSince } }),
  });

  const foodQuery = useQuery({
    queryKey: ['foodEntries', 'range', foodSince],
    queryFn: () => base44.entities.FoodEntry.filter({ date: { $gte: foodSince } }),
  });

  const waterQuery = useQuery({
    queryKey: ['waterLogs', today],
    queryFn: () => base44.entities.WaterLog.filter({ date: today }),
  });

  const saveProfile = async (patch) => {
    const current = profileQuery.data;
    const saved = current
      ? await base44.entities.HealthProfile.update(current.id, patch)
      : await base44.entities.HealthProfile.create({
          onboarded: false,
          daily_step_goal: DEFAULT_STEP_GOAL,
          ...patch,
        });
    queryClient.invalidateQueries({ queryKey: ['healthProfile'] });
    return saved;
  };

  const saveSteps = async (date, steps) => {
    const existing = (stepsQuery.data || []).find((log) => log.date === date);
    if (existing) {
      await base44.entities.StepLog.update(existing.id, { steps, source: 'manual' });
    } else {
      await base44.entities.StepLog.create({ date, steps, source: 'manual' });
    }
    queryClient.invalidateQueries({ queryKey: ['stepLogs'] });
  };

  const addWater = async (amount) => {
    await logWater({ amount_ml: amount, source: 'manual' });
    queryClient.invalidateQueries({ queryKey: ['waterLogs'] });
  };

  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['healthProfile'] }),
    queryClient.invalidateQueries({ queryKey: ['stepLogs'] }),
    queryClient.invalidateQueries({ queryKey: ['foodEntries'] }),
    queryClient.invalidateQueries({ queryKey: ['waterLogs'] }),
  ]);

  return {
    profile: profileQuery.data ?? null,
    stepLogs: stepsQuery.data ?? [],
    foodEntries: foodQuery.data ?? [],
    waterLogs: waterQuery.data ?? [],
    today,
    week,
    isLoading: profileQuery.isLoading || stepsQuery.isLoading || foodQuery.isLoading || waterQuery.isLoading,
    saveProfile,
    saveSteps,
    addWater,
    refresh,
  };
}
