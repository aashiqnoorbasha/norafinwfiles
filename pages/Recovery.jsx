import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import PullToRefresh from '@/components/PullToRefresh';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import { useRecoveryData } from '@/hooks/useRecoveryData';
import { buildTimeline, sumBy, todayKey } from '@/lib/recovery';
import RecoveryHeader from '@/components/recovery/RecoveryHeader';
import RecoveryOverview from '@/components/recovery/RecoveryOverview';
import RecoveryQuickActions from '@/components/recovery/RecoveryQuickActions';
import RecoveryTimeline from '@/components/recovery/RecoveryTimeline';
import RecoveryTabs from '@/components/recovery/RecoveryTabs';
import RecoveryInsights from '@/components/recovery/RecoveryInsights';
import HydrationCard from '@/components/recovery/HydrationCard';
import NapsPanel from '@/components/recovery/NapsPanel';
import MindfulnessPanel from '@/components/recovery/MindfulnessPanel';
import BreaksPanel from '@/components/recovery/BreaksPanel';
import NapSheet from '@/components/recovery/NapSheet';
import MindfulnessSheet from '@/components/recovery/MindfulnessSheet';
import BreakSheet from '@/components/recovery/BreakSheet';
import BreathingSheet from '@/components/recovery/BreathingSheet';

export default function Recovery() {
  useAlarmChecker();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('naps');
  const [sheet, setSheet] = useState(null);
  const [editing, setEditing] = useState(null);
  const [addingWater, setAddingWater] = useState(false);

  const {
    naps,
    sessions,
    breaks,
    waterLogs,
    waterTotalMl,
    waterGoalMl,
    isLoading,
    refresh,
    saveNap,
    removeNap,
    saveSession,
    removeSession,
    saveBreak,
    removeBreak,
    addWater,
  } = useRecoveryData();

  useEffect(() => {
    const requested = searchParams.get('log');
    if (!requested) return;
    if (!['nap', 'mindfulness', 'break', 'breathe'].includes(requested)) return;
    setEditing(null);
    setSheet(requested);
    const next = new URLSearchParams(searchParams);
    next.delete('log');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const today = todayKey();

  const todayNaps = useMemo(() => naps.filter((nap) => nap.date === today), [naps, today]);
  const todaySessions = useMemo(() => sessions.filter((s) => s.date === today), [sessions, today]);
  const todayBreaks = useMemo(() => breaks.filter((b) => b.date === today), [breaks, today]);

  const napMinutes = sumBy(todayNaps, 'duration_minutes');
  const mindfulnessMinutes = sumBy(todaySessions, 'duration_minutes');
  const loggedCount = todayNaps.length + todaySessions.length + todayBreaks.length + waterLogs.length;

  const timeline = useMemo(
    () => buildTimeline({ naps, sessions, breaks, waterLogs }),
    [naps, sessions, breaks, waterLogs]
  );

  const openSheet = (kind, record = null) => {
    setEditing(record);
    setSheet(kind);
  };

  const closeSheet = (open) => {
    if (!open) {
      setSheet(null);
      setEditing(null);
    }
  };

  const handleAddWater = async (amount) => {
    if (addingWater) return;
    setAddingWater(true);
    try {
      await addWater(amount);
    } finally {
      setAddingWater(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-forest" />
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="animate-fade-in space-y-4 pb-2">
        <RecoveryHeader loggedCount={loggedCount} />

        <RecoveryOverview
          napMinutes={napMinutes}
          mindfulnessMinutes={mindfulnessMinutes}
          breakCount={todayBreaks.length}
        />

        <RecoveryQuickActions
          onSelect={(kind) => openSheet(kind)}
        />

        <RecoveryTimeline entries={timeline} />

        <div className="pt-1">
          <RecoveryTabs value={tab} onChange={setTab} />
        </div>

        {tab === 'naps' && (
          <NapsPanel
            naps={naps}
            onLog={() => openSheet('nap')}
            onEdit={(nap) => openSheet('nap', nap)}
            onDelete={removeNap}
          />
        )}

        {tab === 'mindfulness' && (
          <MindfulnessPanel
            sessions={sessions}
            onLog={() => openSheet('mindfulness')}
            onEdit={(session) => openSheet('mindfulness', session)}
            onDelete={removeSession}
          />
        )}

        {tab === 'breaks' && (
          <BreaksPanel
            breaks={breaks}
            onLog={() => openSheet('break')}
            onEdit={(entry) => openSheet('break', entry)}
            onDelete={removeBreak}
          />
        )}

        {tab === 'insights' && (
          <RecoveryInsights naps={naps} sessions={sessions} breaks={breaks} />
        )}

        <HydrationCard
          total={waterTotalMl}
          goal={waterGoalMl}
          onAdd={handleAddWater}
          busy={addingWater}
        />
      </div>

      <NapSheet
        open={sheet === 'nap'}
        onOpenChange={closeSheet}
        nap={sheet === 'nap' ? editing : null}
        onSave={saveNap}
      />
      <MindfulnessSheet
        open={sheet === 'mindfulness'}
        onOpenChange={closeSheet}
        session={sheet === 'mindfulness' ? editing : null}
        onSave={saveSession}
      />
      <BreakSheet
        open={sheet === 'break'}
        onOpenChange={closeSheet}
        entry={sheet === 'break' ? editing : null}
        onSave={saveBreak}
      />
      <BreathingSheet
        open={sheet === 'breathe'}
        onOpenChange={closeSheet}
        onSave={saveSession}
      />
    </PullToRefresh>
  );
}
