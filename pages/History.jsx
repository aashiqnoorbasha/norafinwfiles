import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { Moon, Sun, Star, Trash2, Loader2, Calendar, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BotanicalSprig } from '@/components/botanical/Botanical';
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
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import PullToRefresh from '@/components/PullToRefresh';

export default function History() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState(null);

  const { data: sleepLogs = [], isLoading } = useQuery({
    queryKey: ['sleepLogs'],
    queryFn: async () => base44.entities.SleepLog.list('-date', 90)
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SleepLog.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleepLogs'] });
      setDeleteId(null);
    }
  });

  const formatTime = (time) => {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const groupedLogs = sleepLogs.reduce((acc, log) => {
    const monthKey = format(parseISO(log.date), 'MMMM yyyy');
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(log);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={async () => { await queryClient.invalidateQueries({ queryKey: ['sleepLogs'] }); }}>
    <div className="space-y-6 animate-fade-in">
      <div className="pt-2">
        <p className="text-snoozely-muted text-sm tracking-wide">Sleep</p>
        <h1 className="text-2xl font-extralight text-snoozely-text mt-1">History</h1>
      </div>

      {sleepLogs.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-secondary rounded-2xl p-4 text-center">
            <p className="text-2xl font-extralight text-snoozely-text">
              {sleepLogs.length}
            </p>
            <p className="text-snoozely-muted text-sm mt-1">Nights</p>
          </div>
          <div className="glass-secondary rounded-2xl p-4 text-center">
            <p className="text-2xl font-extralight text-snoozely-text">
              {(sleepLogs.reduce((sum, log) => sum + (log.duration_hours || 0), 0) / sleepLogs.length).toFixed(1)}h
            </p>
            <p className="text-snoozely-muted text-sm mt-1">Avg Sleep</p>
          </div>
          <div className="glass-secondary rounded-2xl p-4 text-center">
            <p className="text-2xl font-extralight text-snoozely-text">
              {(sleepLogs.reduce((sum, log) => sum + (log.quality || 0), 0) / sleepLogs.length).toFixed(1)}
            </p>
            <p className="text-snoozely-muted text-sm mt-1">Avg Quality</p>
          </div>
        </div>
      )}

      {sleepLogs.length === 0 ? (
        <div className="text-center py-12">
          <BotanicalSprig className="mx-auto mb-5 h-8 w-24 text-olive/55" />
          <Calendar className="w-12 h-12 text-snoozely-muted mx-auto mb-4" strokeWidth={1} />
          <p className="text-snoozely-muted">No sleep logs yet</p>
          <p className="text-snoozely-muted text-sm mt-1 opacity-60">Start tracking to see your history</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedLogs).map(([month, logs]) => (
            <div key={month}>
              <h3 className="text-snoozely-muted text-xs tracking-wider uppercase mb-3 px-1">
                {month}
              </h3>
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="glass-secondary rounded-2xl p-4 group transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-snoozely-text font-light">
                          {format(parseISO(log.date), 'EEEE, MMM d')}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="flex items-center gap-1.5 text-snoozely-muted">
                            <Moon className="w-3.5 h-3.5 text-indigo-400" />
                            {formatTime(log.bedtime)}
                          </span>
                          <span className="text-snoozely-muted">→</span>
                          <span className="flex items-center gap-1.5 text-snoozely-muted">
                            <Sun className="w-3.5 h-3.5 text-amber-400" />
                            {formatTime(log.wake_time)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-snoozely-text font-light">
                            {log.duration_hours?.toFixed(1)}h
                          </p>
                          <div className="flex items-center gap-0.5 mt-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${
                                  star <= log.quality 
                                    ? 'text-amber-400 fill-amber-400' 
                                    : 'text-snoozely-border'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        
                        <Link
                          to={`/edit-sleep-log/${log.id}`}
                          aria-label="Edit sleep log"
                          className="grid h-11 w-11 place-items-center rounded-xl text-snoozely-muted hover:bg-indigo-500/10 hover:text-indigo-400 transition-all active:scale-95"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteId(log.id)}
                          aria-label="Delete sleep log"
                          className="grid h-11 w-11 place-items-center rounded-xl bg-red-500/5 hover:bg-red-500/10 text-snoozely-muted hover:text-red-400 transition-all active:scale-95"
                        >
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
            <AlertDialogTitle className="text-snoozely-text">Delete Entry?</AlertDialogTitle>
            <AlertDialogDescription className="text-snoozely-muted">
              This will permanently remove this sleep log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="btn-glass h-11 rounded-xl">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deleteId)}
              className="btn-liquid btn-danger h-11 rounded-xl border-0"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </PullToRefresh>
  );
}
