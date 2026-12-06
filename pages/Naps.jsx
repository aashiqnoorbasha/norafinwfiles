import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { Loader2, Plus, Star, Trash2, Coffee, Moon, Check, Clock } from 'lucide-react';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import ScreenHeader from '@/components/ScreenHeader';
import PullToRefresh from '@/components/PullToRefresh';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Naps() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    start_time: '14:00',
    end_time: '14:30',
    quality: 3
  });

  const { data: naps = [], isLoading: napsLoading } = useQuery({
    queryKey: ['naps'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.Nap.filter(
        { created_by: user.email },
        '-date',
        50
      );
    }
  });

  const { data: sleepLogs = [] } = useQuery({
    queryKey: ['sleepLogs'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.SleepLog.filter(
        { created_by: user.email },
        '-date',
        7
      );
    }
  });

  const calcDuration = (start, end) => {
    const [sH, sM] = start.split(':').map(Number);
    const [eH, eM] = end.split(':').map(Number);
    let sMin = sH * 60 + sM;
    let eMin = eH * 60 + eM;
    if (eMin <= sMin) eMin += 24 * 60;
    return eMin - sMin;
  };

  const createMutation = useMutation({
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: ['naps'] });
      const previousNaps = queryClient.getQueryData(['naps']);
      const duration = calcDuration(data.start_time, data.end_time);
      queryClient.setQueryData(['naps'], (old) => [{
        ...data,
        duration_minutes: duration,
        id: 'temp-' + Date.now(),
        created_date: new Date().toISOString()
      }, ...(old || [])]);
      return { previousNaps };
    },
    onError: (err, vars, context) => {
      queryClient.setQueryData(['naps'], context.previousNaps);
    },
    mutationFn: async (data) => {
      const duration = calcDuration(data.start_time, data.end_time);
      return base44.entities.Nap.create({
        ...data,
        duration_minutes: duration
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['naps'] });
      setSaved(true);
      setTimeout(() => { setSaved(false); setShowForm(false); }, 1500);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Nap.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['naps'] });
      setDeleteId(null);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  // Today's total rest
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayNaps = naps.filter(n => n.date === today);
  const todaySleep = sleepLogs.find(l => l.date === today);
  const todayNapMinutes = todayNaps.reduce((s, n) => s + (n.duration_minutes || 0), 0);
  const todaySleepMinutes = todaySleep ? (todaySleep.duration_hours || 0) * 60 : 0;
  const totalRestHours = (todaySleepMinutes + todayNapMinutes) / 60;

  const formatTime = (time) => {
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    return `${hour % 12 || 12}:${m} ${ampm}`;
  };

  const formatDuration = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const groupedNaps = naps.reduce((acc, nap) => {
    const monthKey = format(parseISO(nap.date), 'MMMM yyyy');
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(nap);
    return acc;
  }, {});

  if (napsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  const SpinInput = ({ value, onChange, label }) => {
    const [h, m] = value.split(':');
    const display = (() => {
      const hourNum = parseInt(h);
      const ampm = hourNum >= 12 ? 'PM' : 'AM';
      return { hour: (hourNum % 12 || 12).toString().padStart(2, '0'), min: m, ampm };
    })();
    return (
      <div className="flex-1">
        <label className="text-snoozely-muted text-xs mb-2 block">{label}</label>
        <div className="flex items-center justify-center gap-1">
          <div className="flex flex-col items-center">
            <button type="button" onClick={() => onChange(`${(parseInt(h) + 1) % 24}`.padStart(2, '0') + `:${m}`)} className="grid h-11 w-11 place-items-center rounded-lg text-snoozely-muted hover:text-indigo-400 active:scale-95"><span className="text-base">↑</span></button>
            <span className="text-xl font-extralight text-snoozely-text w-8 text-center">{display.hour}</span>
            <button type="button" onClick={() => onChange(`${(parseInt(h) - 1 + 24) % 24}`.padStart(2, '0') + `:${m}`)} className="grid h-11 w-11 place-items-center rounded-lg text-snoozely-muted hover:text-indigo-400 active:scale-95"><span className="text-base">↓</span></button>
          </div>
          <span className="text-lg font-extralight text-snoozely-muted">:</span>
          <div className="flex flex-col items-center">
            <button type="button" onClick={() => onChange(`${h}:${(parseInt(m) + 5) % 60}`.padStart(2, '0'))} className="grid h-11 w-11 place-items-center rounded-lg text-snoozely-muted hover:text-indigo-400 active:scale-95"><span className="text-base">↑</span></button>
            <span className="text-xl font-extralight text-snoozely-text w-8 text-center">{display.min}</span>
            <button type="button" onClick={() => onChange(`${h}:${(parseInt(m) - 5 + 60) % 60}`.padStart(2, '0'))} className="grid h-11 w-11 place-items-center rounded-lg text-snoozely-muted hover:text-indigo-400 active:scale-95"><span className="text-base">↓</span></button>
          </div>
          <span className="ml-1 text-xs text-indigo-400 font-medium">{display.ampm}</span>
        </div>
      </div>
    );
  };

  return (
    <PullToRefresh onRefresh={async () => { await queryClient.invalidateQueries({ queryKey: ['naps'] }); await queryClient.invalidateQueries({ queryKey: ['sleepLogs'] }); }}>
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Daytime" title="Restorative Moments" showBack={false} />

      {/* Today's Total Rest */}
      <div className="glass-elevated rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10">
              <Coffee className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-snoozely-muted text-xs">Today's Total Rest</p>
              <p className="text-snoozely-text font-light text-sm">{format(new Date(), 'EEEE, MMM d')}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-8">
          <div className="text-center">
            <p className="text-4xl font-extralight text-snoozely-text">
              {totalRestHours.toFixed(1)}<span className="text-lg text-snoozely-muted ml-1">h</span>
            </p>
            <p className="text-snoozely-muted text-xs mt-1">Total</p>
          </div>
          <div className="w-px h-12 bg-snoozely-border" />
          <div className="text-center">
            <p className="text-2xl font-extralight text-snoozely-text">{(todaySleepMinutes / 60).toFixed(1)}h</p>
            <p className="text-snoozely-muted text-xs flex items-center gap-1 mt-1"><Moon className="w-3 h-3" /> Night</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-extralight text-snoozely-text">{formatDuration(todayNapMinutes)}</p>
            <p className="text-snoozely-muted text-xs flex items-center gap-1 mt-1"><Coffee className="w-3 h-3" /> Naps</p>
          </div>
        </div>
      </div>

      {/* Add Nap Button / Form */}
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="glass-interactive w-full py-4 rounded-2xl border-dashed text-snoozely-muted hover:text-indigo-400 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" /> Log a Nap
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="glass-elevated rounded-2xl p-5 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-snoozely-text font-light">New Nap</h3>
            <button type="button" onClick={() => setShowForm(false)} className="inline-flex min-h-11 items-center rounded-lg px-2 text-snoozely-muted text-sm hover:text-snoozely-text">Cancel</button>
          </div>

          <div className="flex items-center gap-2 text-snoozely-muted text-sm">
            <Clock className="w-4 h-4" />
            <input
              type="date"
              max={new Date().toISOString().split('T')[0]}
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="bg-transparent text-snoozely-text outline-none"
            />
          </div>

          <div className="flex gap-3 rounded-xl bg-snoozely-card/40 border border-snoozely-border/60 p-3">
            <SpinInput value={formData.start_time} onChange={(v) => setFormData({ ...formData, start_time: v })} label="Start" />
            <div className="w-px bg-snoozely-border" />
            <SpinInput value={formData.end_time} onChange={(v) => setFormData({ ...formData, end_time: v })} label="End" />
          </div>

          <div className="text-center text-snoozely-muted text-xs">
            Duration: {formatDuration(calcDuration(formData.start_time, formData.end_time))}
          </div>

          <div>
            <label className="text-snoozely-muted text-xs mb-2 block">Rest Quality</label>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((r) => (
                <button key={r} type="button" onClick={() => setFormData({ ...formData, quality: r })}
                  className={`grid h-11 w-11 place-items-center rounded-xl transition-all ${formData.quality >= r ? 'text-amber-400 scale-105' : 'text-snoozely-muted/40 hover:text-snoozely-muted'}`}>
                  <Star className={`w-6 h-6 ${formData.quality >= r ? 'fill-amber-400' : ''}`} strokeWidth={1.5} />
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={createMutation.isPending || saved}
            className={`w-full py-3 rounded-2xl font-medium transition-all duration-300 ${saved ? 'bg-emerald-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]' : 'btn-liquid'}`}>
            {createMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : saved ? <span className="flex items-center justify-center gap-2"><Check className="w-5 h-5" /> Logged</span> : 'Log Nap'}
          </button>
        </form>
      )}

      {/* Nap History */}
      {naps.length === 0 && !showForm ? (
        <div className="text-center py-8">
          <Coffee className="w-10 h-10 text-snoozely-muted/40 mx-auto mb-3" strokeWidth={1} />
          <p className="text-snoozely-muted text-sm">No naps logged yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedNaps).map(([month, monthNaps]) => (
            <div key={month}>
              <h3 className="text-snoozely-muted text-xs uppercase tracking-wider mb-2 px-1">{month}</h3>
              <div className="space-y-2">
                {monthNaps.map((nap) => (
                  <div key={nap.id} className="glass-secondary rounded-2xl p-4 group">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-snoozely-text font-light">{format(parseISO(nap.date), 'EEE, MMM d')}</p>
                        <div className="flex items-center gap-3 mt-1 text-sm text-snoozely-muted">
                          <span>{formatTime(nap.start_time)}</span>
                          <span>→</span>
                          <span>{formatTime(nap.end_time)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-snoozely-text font-light">{formatDuration(nap.duration_minutes)}</p>
                          {nap.quality > 0 && (
                            <div className="flex items-center gap-0.5 mt-1 justify-end">
                              {[1,2,3,4,5].map(s => (
                                <Star key={s} className={`w-3 h-3 ${s <= nap.quality ? 'text-amber-400 fill-amber-400' : 'text-snoozely-muted/30'}`} />
                              ))}
                            </div>
                          )}
                        </div>
                        <button onClick={() => setDeleteId(nap.id)} aria-label="Delete nap" className="grid h-11 w-11 place-items-center rounded-xl bg-red-500/5 hover:bg-red-500/10 text-snoozely-muted hover:text-red-400 transition-all active:scale-95">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-snoozely-text">Delete Nap?</AlertDialogTitle>
            <AlertDialogDescription className="text-snoozely-muted">This will permanently remove this entry.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="btn-glass h-11 rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteId)} className="btn-liquid btn-danger h-11 rounded-xl border-0">
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </PullToRefresh>
  );
}
