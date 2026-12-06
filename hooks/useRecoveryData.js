import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { todayKey } from '@/lib/recovery';
import { logWater, waterGoal, waterTotal } from '@/lib/water';

const KEYS = {
  naps: ['recovery', 'naps'],
  sessions: ['recovery', 'sessions'],
  breaks: ['recovery', 'breaks'],
  water: ['recovery', 'water'],
  profile: ['recovery', 'profile'],
};

export function useRecoveryData() {
  const queryClient = useQueryClient();
  const today = todayKey();

  const napsQuery = useQuery({
    queryKey: KEYS.naps,
    queryFn: () => base44.entities.Nap.list('-date', 60),
  });

  const sessionsQuery = useQuery({
    queryKey: KEYS.sessions,
    queryFn: () => base44.entities.MindfulnessSession.list('-date', 60),
  });

  const breaksQuery = useQuery({
    queryKey: KEYS.breaks,
    queryFn: () => base44.entities.RecoveryBreak.list('-date', 60),
  });

  const waterQuery = useQuery({
    queryKey: [...KEYS.water, today],
    queryFn: () => base44.entities.WaterLog.filter({ date: today }),
  });

  const profileQuery = useQuery({
    queryKey: KEYS.profile,
    queryFn: async () => {
      const rows = await base44.entities.HealthProfile.list('-created_date', 1);
      return rows[0] ?? null;
    },
  });

  const refresh = () =>
    Promise.all(
      Object.values(KEYS).map((queryKey) => queryClient.invalidateQueries({ queryKey }))
    );

  const saveNap = async (payload, id) => {
    const saved = id
      ? await base44.entities.Nap.update(id, payload)
      : await base44.entities.Nap.create(payload);
    queryClient.invalidateQueries({ queryKey: KEYS.naps });
    return saved;
  };

  const removeNap = async (id) => {
    await base44.entities.Nap.delete(id);
    queryClient.invalidateQueries({ queryKey: KEYS.naps });
  };

  const saveSession = async (payload, id) => {
    const saved = id
      ? await base44.entities.MindfulnessSession.update(id, payload)
      : await base44.entities.MindfulnessSession.create(payload);
    queryClient.invalidateQueries({ queryKey: KEYS.sessions });
    return saved;
  };

  const removeSession = async (id) => {
    await base44.entities.MindfulnessSession.delete(id);
    queryClient.invalidateQueries({ queryKey: KEYS.sessions });
  };

  const saveBreak = async (payload, id) => {
    const saved = id
      ? await base44.entities.RecoveryBreak.update(id, payload)
      : await base44.entities.RecoveryBreak.create(payload);
    queryClient.invalidateQueries({ queryKey: KEYS.breaks });
    return saved;
  };

  const removeBreak = async (id) => {
    await base44.entities.RecoveryBreak.delete(id);
    queryClient.invalidateQueries({ queryKey: KEYS.breaks });
  };

  const addWater = async (amount) => {
    await logWater({ amount_ml: amount, source: 'manual' });
    queryClient.invalidateQueries({ queryKey: KEYS.water });
    queryClient.invalidateQueries({ queryKey: ['waterLogs'] });
  };

  const waterLogs = waterQuery.data ?? [];

  return {
    naps: napsQuery.data ?? [],
    sessions: sessionsQuery.data ?? [],
    breaks: breaksQuery.data ?? [],
    waterLogs,
    waterTotalMl: waterTotal(waterLogs),
    waterGoalMl: waterGoal(profileQuery.data),
    isLoading:
      napsQuery.isLoading ||
      sessionsQuery.isLoading ||
      breaksQuery.isLoading ||
      waterQuery.isLoading,
    refresh,
    saveNap,
    removeNap,
    saveSession,
    removeSession,
    saveBreak,
    removeBreak,
    addWater,
  };
}
