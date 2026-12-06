import { format, subDays } from 'date-fns';

export const todayKey = () => format(new Date(), 'yyyy-MM-dd');

export const MINDFULNESS_ACTIVITIES = [
  { value: 'meditation', label: 'Meditation' },
  { value: 'guided_relaxation', label: 'Guided relaxation' },
  { value: 'quiet_reflection', label: 'Quiet reflection' },
  { value: 'mindful_breathing', label: 'Mindful breathing' },
];

export const BREAK_TYPES = [
  { value: 'screen', label: 'Screen break' },
  { value: 'quiet', label: 'Quiet break' },
  { value: 'stretching', label: 'Stretching break' },
  { value: 'outdoor', label: 'Outdoor break' },
  { value: 'downtime', label: 'Personal downtime' },
];

export const labelFor = (list, value) =>
  list.find((item) => item.value === value)?.label ?? value;

export function formatMinutes(mins) {
  const value = Math.round(Number(mins) || 0);
  if (value <= 0) return '0m';
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  if (!hours) return `${minutes}m`;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

export function clockLabel(time) {
  if (!time || !/^\d{1,2}:\d{2}/.test(time)) return '';
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function minutesFromClock(time) {
  if (!time || !/^\d{1,2}:\d{2}/.test(time)) return null;
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function addMinutesToClock(start, minutes) {
  if (!start || !/^\d{1,2}:\d{2}/.test(start)) return start;
  const base = minutesFromClock(start) + Math.round(Number(minutes) || 0);
  const wrapped = ((base % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function durationBetween(start, end) {
  const from = minutesFromClock(start);
  const to = minutesFromClock(end);
  if (from === null || to === null) return 0;
  const diff = to > from ? to - from : to + 1440 - from;
  return diff;
}

export const sumBy = (rows = [], key) =>
  rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);

export function lastSevenDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const day = subDays(new Date(), 6 - index);
    return {
      key: format(day, 'yyyy-MM-dd'),
      initial: format(day, 'EEEEE'),
      label: format(day, 'EEEE d MMM'),
    };
  });
}

const recordTime = (record) => {
  if (record.start_time) return record.start_time;
  if (record.created_date) return format(new Date(record.created_date), 'HH:mm');
  return null;
};

// Merges everything logged today into one chronological feed.
export function buildTimeline({ naps = [], sessions = [], breaks = [], waterLogs = [] }) {
  const today = todayKey();
  const entries = [];

  naps.filter((n) => n.date === today).forEach((nap) => {
    entries.push({
      id: `nap-${nap.id}`,
      kind: 'nap',
      title: 'Nap',
      detail: formatMinutes(nap.duration_minutes),
      time: nap.start_time,
      sortAt: minutesFromClock(nap.start_time) ?? 0,
    });
  });

  sessions.filter((s) => s.date === today).forEach((session) => {
    const time = recordTime(session);
    entries.push({
      id: `session-${session.id}`,
      kind: 'mindfulness',
      title: labelFor(MINDFULNESS_ACTIVITIES, session.activity),
      detail: formatMinutes(session.duration_minutes),
      time,
      sortAt: minutesFromClock(time) ?? 0,
    });
  });

  breaks.filter((b) => b.date === today).forEach((entry) => {
    const time = recordTime(entry);
    entries.push({
      id: `break-${entry.id}`,
      kind: 'break',
      title: labelFor(BREAK_TYPES, entry.break_type),
      detail: formatMinutes(entry.duration_minutes),
      time,
      sortAt: minutesFromClock(time) ?? 0,
    });
  });

  waterLogs.forEach((log) => {
    const time = recordTime(log);
    entries.push({
      id: `water-${log.id}`,
      kind: 'water',
      title: 'Water',
      detail: `${Math.round(Number(log.amount_ml) || 0)} ml`,
      time,
      sortAt: minutesFromClock(time) ?? 0,
    });
  });

  return entries.sort((a, b) => a.sortAt - b.sortAt);
}

export function weeklyMomentCounts({ naps = [], sessions = [], breaks = [] }, days) {
  const counts = days.map((day) => ({
    ...day,
    naps: naps.filter((n) => n.date === day.key).length,
    sessions: sessions.filter((s) => s.date === day.key).length,
    breaks: breaks.filter((b) => b.date === day.key).length,
  }));
  return counts.map((day) => ({ ...day, total: day.naps + day.sessions + day.breaks }));
}
