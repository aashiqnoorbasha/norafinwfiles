import React, { useState } from 'react';
import { format } from 'date-fns';
import { Moon, Sun, Loader2, Check } from 'lucide-react';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter } from '@/components/ui/drawer';
import TimePicker from '@/components/sleep/TimePicker';
import QualitySelector from '@/components/sleep/QualitySelector';
import { calcDurationHours, formatDuration } from '@/lib/sleepTime';

export default function ManualLogSheet({ open, onOpenChange, onSave, saving, saved }) {
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState(3);
  const [notes, setNotes] = useState('');
  const duration = calcDurationHours(bedtime, wakeTime);

  const handleSave = () => {
    onSave({
      date: format(new Date(), 'yyyy-MM-dd'),
      bedtime,
      wake_time: wakeTime,
      quality,
      fell_asleep_time: null,
      mood: '',
      factors: [],
      notes
    });
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-w-lg mx-auto rounded-t-3xl">
        <DrawerHeader className="text-left">
          <DrawerTitle className="text-snoozely-text font-light text-lg">Log Manually</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 space-y-4 overflow-y-auto pb-2 max-h-[70vh]">
          <TimePicker label="Bedtime" icon={Moon} value={bedtime} onChange={setBedtime} />
          <TimePicker label="Wake Time" icon={Sun} value={wakeTime} onChange={setWakeTime} />
          <div className="rounded-2xl bg-snoozely-card/40 border border-snoozely-border/50 p-5">
            <QualitySelector value={quality} onChange={setQuality} />
          </div>
          <div className="rounded-2xl bg-snoozely-card/40 border border-snoozely-border/50 p-4">
            <label className="text-snoozely-muted text-xs uppercase tracking-wider">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Anything worth noting…"
              className="w-full mt-2 bg-transparent text-snoozely-text font-light text-sm outline-none resize-none placeholder:text-snoozely-muted/50"
            />
          </div>
          <p className="text-center text-snoozely-muted text-sm font-light">{formatDuration(duration)}</p>
        </div>
        <DrawerFooter className="max-w-lg mx-auto w-full">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || saved}
            className={`w-full py-4 rounded-2xl text-sm font-light flex items-center justify-center gap-2 ${
              saved ? 'bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-12px_rgba(16,185,129,0.6)]' : 'btn-liquid'
            }`}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <><Check className="w-4 h-4" /> Saved</> : 'Save Log'}
          </button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
