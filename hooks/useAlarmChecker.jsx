import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';

export function useAlarmChecker() {
  const navigate = useNavigate();

  useEffect(() => {
    let alarm = null;

    const checkAlarm = async () => {
      try {
        const alarms = await base44.entities.Alarm.filter(
          { is_active: true },
          '-created_date',
          1
        );
        alarm = alarms[0];
        if (!alarm) return;

        const now = new Date();
        const currentH = now.getHours();
        const currentM = now.getMinutes();
        const [alarmH, alarmM] = alarm.alarm_time.split(':').map(Number);
        const today = format(now, 'yyyy-MM-dd');

        if (currentH === alarmH && currentM === alarmM && alarm.last_triggered_date !== today) {
          navigate(createPageUrl('AlarmRing'));
        }
      } catch (e) {
        // ignore
      }
    };

    checkAlarm();
    const interval = setInterval(checkAlarm, 15000);
    return () => clearInterval(interval);
  }, [navigate]);
}
