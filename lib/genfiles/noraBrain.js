import { format } from 'date-fns';
import { base44 } from '@/api/base44Client';
import { calcDurationHours, formatDuration, SLEEP_FACTORS } from '@/lib/sleepTime';
import { formatWater, logWater } from '@/lib/water';

const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'Natural spoken answer, 1-3 short sentences' },
    action: { type: 'string', description: 'none | log_sleep | log_nap | log_water' },
    water: {
      type: 'object',
      properties: {
        amount_ml: { type: 'number', description: 'Millilitres of water the user just drank' }
      }
    },
    sleep_log: {
      type: 'object',
      properties: {
        date: { type: 'string' },
        bedtime: { type: 'string' },
        fell_asleep_time: { type: 'string' },
        wake_time: { type: 'string' },
        quality: { type: 'number' },
        mood: { type: 'string' },
        factors: { type: 'array', items: { type: 'string' } },
        notes: { type: 'string' }
      }
    },
    nap: {
      type: 'object',
      properties: {
        date: { type: 'string' },
        start_time: { type: 'string' },
        end_time: { type: 'string' },
        quality: { type: 'number' },
        notes: { type: 'string' }
      }
    }
  }
};

const clampQuality = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(5, Math.max(1, Math.round(n)));
};

export async function loadNoraContext() {
  const [logs, naps] = await Promise.all([
    base44.entities.SleepLog.list('-date', 14),
    base44.entities.Nap.list('-date', 5)
  ]);
  return { logs: logs || [], naps: naps || [] };
}

function contextLines({ logs, naps }) {
  if (!logs.length && !naps.length) {
    return 'The user has no sleep or nap entries yet.';
  }

  const nights = logs.slice(0, 10).map((log) => {
    const bedtime = log.fell_asleep_time || log.bedtime;
    const hours = Number(log.duration_hours) || calcDurationHours(bedtime, log.wake_time);
    const extras = [
      log.quality ? `quality ${log.quality}/5` : null,
      log.mood ? `mood ${log.mood}` : null,
      log.factors?.length ? `factors: ${log.factors.join(', ')}` : null
    ].filter(Boolean).join(', ');
    return `- ${log.date}: bed ${bedtime || 'unknown'}, woke ${log.wake_time || 'unknown'}, ${hours.toFixed(1)}h${extras ? `, ${extras}` : ''}`;
  });

  const durations = logs
    .map((log) => Number(log.duration_hours) || calcDurationHours(log.fell_asleep_time || log.bedtime, log.wake_time))
    .filter((hours) => Number.isFinite(hours) && hours > 0);
  const qualities = logs.map((log) => Number(log.quality)).filter((q) => Number.isFinite(q) && q > 0);

  const averages = [
    durations.length ? `average ${(durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1)}h across ${durations.length} nights` : null,
    qualities.length ? `average quality ${(qualities.reduce((a, b) => a + b, 0) / qualities.length).toFixed(1)}/5` : null
  ].filter(Boolean).join(', ');

  const napLines = naps.map((nap) => `- ${nap.date}: ${nap.start_time}-${nap.end_time} (${nap.duration_minutes || Math.round(calcDurationHours(nap.start_time, nap.end_time) * 60)} min)`);

  return [
    `Sleep log (most recent first):\n${nights.join('\n')}`,
    averages ? `Summary: ${averages}.` : null,
    napLines.length ? `Recent naps:\n${napLines.join('\n')}` : null
  ].filter(Boolean).join('\n');
}

function buildPrompt({ today, weekday, history, context, text }) {
  const recent = history
    .filter((message) => message.role === 'user' || message.role === 'nora')
    .slice(-6)
    .map((message) => `${message.role === 'user' ? 'User' : 'Nora'}: ${message.text}`)
    .join('\n');

  return `You are Nora, the calm sleep companion inside the user's sleep tracking app. Today is ${weekday}, ${today}.

${contextLines(context)}

How to answer:
- Answer questions about sleep, naps, water and daily habits using the data above. Spot patterns (weekday bedtimes, duration drift, quality vs. factors) when asked.
- If there are fewer than 3 nights logged, say plainly that you need a few more nights before a pattern means anything.
- Be warm and brief: 1 to 3 short sentences, natural spoken language, no markdown, no emoji, no lists.
- Never diagnose. For anything medical or persistent, gently suggest a clinician.
- Use action "log_sleep" only when the user clearly states a bedtime and a wake time for one night (quality, mood and factors are optional). Use 24-hour HH:mm. Treat "last night" as today's date (${today}).
- Use action "log_nap" only when the user clearly states a nap start and end time.
- Use action "log_water" when the user says they drank water (or finished a glass of water). Put the amount in water.amount_ml in millilitres: a sip 50, a cup 240, a glass 250, a bottle 500, a large bottle 750. If no amount is stated, use 250.
- Map quality words to 1-5: great/excellent 5, good 4, okay/fine 3, poor 2, awful 1.
- If a time is missing, ask for it and keep action "none". Never invent times.
- When you log something, confirm it briefly in the reply ("Logged: about 7 hours 20 minutes, quality good").${recent ? `\n\nConversation so far:\n${recent}` : ''}

User just said: "${text}"`;
}

async function applyResult(result, today) {
  const action = ['log_sleep', 'log_nap', 'log_water'].includes(result?.action) ? result.action : 'none';
  const reply = (result?.reply || '').trim() || 'I am here. Tell me about your sleep.';

  if (action === 'log_sleep') {
    const log = result.sleep_log || {};
    const bedtime = TIME_RE.test(log.bedtime || '') ? log.bedtime : null;
    const wakeTime = TIME_RE.test(log.wake_time || '') ? log.wake_time : null;
    if (!bedtime || !wakeTime) {
      return { reply: 'I still need your bedtime and wake-up time to log that night.', action: 'none', actionLabel: null };
    }
    const fellAsleep = TIME_RE.test(log.fell_asleep_time || '') ? log.fell_asleep_time : null;
    const duration = calcDurationHours(fellAsleep || bedtime, wakeTime);
    const factors = Array.isArray(log.factors) ? log.factors.filter((factor) => SLEEP_FACTORS.includes(factor)) : [];

    await base44.entities.SleepLog.create({
      date: DATE_RE.test(log.date || '') ? log.date : today,
      bedtime,
      wake_time: wakeTime,
      fell_asleep_time: fellAsleep,
      quality: clampQuality(log.quality) || 3,
      duration_hours: Number(duration.toFixed(2)),
      mood: log.mood || null,
      factors,
      notes: log.notes || ''
    });

    return { reply, action, actionLabel: `Logged ${formatDuration(duration)} of sleep` };
  }

  if (action === 'log_nap') {
    const nap = result.nap || {};
    const start = TIME_RE.test(nap.start_time || '') ? nap.start_time : null;
    const end = TIME_RE.test(nap.end_time || '') ? nap.end_time : null;
    if (!start || !end) {
      return { reply: 'I need the nap start and end time to log that.', action: 'none', actionLabel: null };
    }
    const minutes = Math.round(calcDurationHours(start, end) * 60);

    await base44.entities.Nap.create({
      date: DATE_RE.test(nap.date || '') ? nap.date : today,
      start_time: start,
      end_time: end,
      duration_minutes: minutes,
      quality: clampQuality(nap.quality) || null,
      description: nap.notes || ''
    });

    return { reply, action, actionLabel: `Logged a ${minutes} minute nap` };
  }

  if (action === 'log_water') {
    const amount = Math.min(4000, Math.max(50, Math.round(Number(result.water?.amount_ml) || 250)));
    const outcome = await logWater({ amount_ml: amount, source: 'voice' });
    const replyText = outcome?.reachedGoal
      ? `${reply} That brings you to ${formatWater(outcome.total)} today, past your ${formatWater(outcome.goal)} goal.`
      : reply;

    return {
      reply: replyText,
      action,
      actionLabel: `Added ${formatWater(amount)} of water · ${formatWater(outcome?.total || 0)} of ${formatWater(outcome?.goal || 0)}`,
      water: outcome
    };
  }

  return { reply, action: 'none', actionLabel: null };
}

export async function runNoraTurn({ text, history = [], context }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const weekday = format(new Date(), 'EEEE');

  const result = await base44.integrations.Core.InvokeLLM({
    prompt: buildPrompt({ today, weekday, history, context, text }),
    response_json_schema: RESPONSE_SCHEMA
  });

  return applyResult(result, today);
}
