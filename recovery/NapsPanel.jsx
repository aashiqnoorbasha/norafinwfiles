import React, { useState } from 'react';
import { format, parseISO, startOfWeek, isAfter } from 'date-fns';
import { Coffee, Pencil, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { clockLabel, formatMinutes, sumBy } from '@/lib/recovery';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function NapsPanel({ naps = [], onLog, onEdit, onDelete }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekNaps = naps.filter((nap) => isAfter(parseISO(nap.date), weekStart));
  const recent = naps.slice(0, 8);

  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] font-medium leading-none text-snoozely-text">Naps</h2>
          <p className="mt-1.5 text-[12.5px] text-snoozely-muted">
            {weekNaps.length
              ? `${weekNaps.length} this week · ${formatMinutes(sumBy(weekNaps, 'duration_minutes'))}`
              : 'No naps recorded this week'}
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={onLog}>Log a nap</Button>
      </div>

      {recent.length === 0 ? (
        <div className="mt-6 flex flex-col items-center py-4 text-center">
          <Coffee className="h-8 w-8 text-snoozely-muted-soft" strokeWidth={1.2} aria-hidden="true" />
          <p className="mt-3 text-[13px] text-snoozely-muted">No naps logged yet.</p>
          <p className="mt-1 text-[12px] text-snoozely-muted-soft">
            Rest you take during the day is worth keeping track of.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-snoozely-border/70">
          {recent.map((nap) => (
            <li key={nap.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium text-snoozely-text">
                  {format(parseISO(nap.date), 'EEE, MMM d')}
                </p>
                <p className="mt-0.5 text-[12px] tabular-nums text-snoozely-muted">
                  {clockLabel(nap.start_time)} → {clockLabel(nap.end_time)} · {formatMinutes(nap.duration_minutes)}
                </p>
              </div>
              {nap.quality > 0 && (
                <span className="flex items-center gap-0.5" aria-label={`Rated ${nap.quality} of 5`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      aria-hidden="true"
                      className={`h-3 w-3 ${star <= nap.quality ? 'fill-olive text-olive' : 'text-snoozely-muted/30'}`}
                    />
                  ))}
                </span>
              )}
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => onEdit(nap)}
                  aria-label={`Edit nap on ${format(parseISO(nap.date), 'MMM d')}`}
                  className="icon-btn border-0 bg-transparent"
                >
                  <Pencil className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(nap)}
                  aria-label={`Delete nap on ${format(parseISO(nap.date), 'MMM d')}`}
                  className="icon-btn border-0 bg-transparent hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent className="max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-snoozely-text">Delete this nap?</AlertDialogTitle>
            <AlertDialogDescription className="text-snoozely-muted">
              This removes the entry permanently.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="btn-glass h-11 rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onDelete(pendingDelete.id);
                setPendingDelete(null);
              }}
              className="btn-destructive h-11 rounded-xl border-0"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
