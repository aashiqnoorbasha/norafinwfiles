import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const shift = (hhmm, deltaMin) => {
  const t = (toMin(hhmm) + deltaMin + 24 * 60) % (24 * 60);
  return `${Math.floor(t / 60).toString().padStart(2, '0')}:${(t % 60).toString().padStart(2, '0')}`;
};

// Fires once per day during the 30-minute wind-down window before target bedtime.
export function useEveningReminder() {
  const [reminder, setReminder] = useState(null);

  useEffect(() => {
    const check = async () => {
      try {
        // Respect active snooze
        if (Date.now() < Number(localStorage.getItem('eveningReminder_snoozeUntil') || 0)) return;

        const goals = await base44.entities.SleepGoal.list('-created_date', 1);
        const goal = goals[0];
        if (!goal || !goal.enable_reminders || !goal.target_bedtime) {
          setReminder(null);
          return;
        }
        const bedtime = goal.target_bedtime;
        const reminderTime = shift(bedtime, -30);
        const now = new Date();
        const nowMin = now.getHours() * 60 + now.getMinutes();
        const rMin = toMin(reminderTime);
        const bMin = toMin(bedtime);
        const inWindow = rMin < bMin
          ? (nowMin >= rMin && nowMin < bMin)
          : (nowMin >= rMin || nowMin < bMin);
        const today = format(now, 'yyyy-MM-dd');
        const firedKey = `eveningReminder_${today}`;
        if (inWindow && !localStorage.getItem(firedKey)) {
          localStorage.setItem(firedKey, '1');
          setReminder({ bedtime, reminderTime, date: today });
        }
      } catch (e) {
        // ignore
      }
    };

    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  const dismiss = () => setReminder(null);

  // Push the reminder back by 15 minutes; allow it to re-fire after the snooze window.
  const snooze = () => {
    localStorage.setItem('eveningReminder_snoozeUntil', String(Date.now() + 15 * 60 * 1000));
    localStorage.removeItem(`eveningReminder_${format(new Date(), 'yyyy-MM-dd')}`);
    setReminder(null);
  };

  return { reminder, dismiss, snooze };
}
