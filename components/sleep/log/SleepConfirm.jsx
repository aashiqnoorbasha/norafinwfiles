import React from 'react';
import { format } from 'date-fns';
import { Loader2, Check } from 'lucide-react';
import { format12, formatDuration, calcDurationHours, qualityLabel } from '@/lib/sleepTime';

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-snoozely-border/40 last:border-0">
      <span className="text-snoozely-muted text-sm font-light">{label}</span>
      <span className="text-snoozely-text text-sm font-light">{value}</span>
    </div>
  );
}

export default function SleepConfirm({ data, onSave, onEdit, saving, saved }) {
  const duration = calcDurationHours(data.fell_asleep_time || data.bedtime, data.wake_time);
  const mentioned = [data.mood, ...(data.factors || [])].filter(Boolean).join(', ');

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-snoozely-text text-2xl font-light">Last Night</h2>
        <p className="text-snoozely-muted text-sm">{format(new Date(data.date), 'EEEE, MMM d')}</p>
      </div>

      <div className="glass-secondary rounded-2xl p-5">
        <Row label="Bedtime" value={format12(data.bedtime)} />
        {data.fell_asleep_time && <Row label="Fell Asleep" value={format12(data.fell_asleep_time)} />}
        <Row label="Wake Time" value={format12(data.wake_time)} />
        <Row label="Sleep Duration" value={formatDuration(duration)} />
        <Row label="Quality" value={qualityLabel(data.quality)} />
        {mentioned && <Row label="Mentioned" value={mentioned} />}
      </div>

      <button
        type="button"
        onClick={onSave}
        disabled={saving || saved}
        className={`w-full py-5 rounded-2xl text-base font-light flex items-center justify-center gap-2 ${
          saved ? 'bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-12px_rgba(16,185,129,0.6)]' : 'btn-liquid'
        }`}
      >
        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : saved ? <><Check className="w-5 h-5" /> Saved</> : 'Save Log'}
      </button>

      <button
        type="button"
        onClick={onEdit}
        disabled={saving}
        className="btn-glass w-full py-4 rounded-2xl text-sm font-light"
      >
        Edit
      </button>
    </div>
  );
}
