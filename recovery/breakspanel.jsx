import React, { useState } from 'react';
import { format, parseISO, startOfWeek, isAfter } from 'date-fns';
import { Leaf, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BREAK_TYPES, clockLabel, formatMinutes, labelFor, sumBy } from '@/lib/recovery';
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

export default function BreaksPanel({ breaks = [], onLog, onEdit, onDelete }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekBreaks = breaks.filter((entry) => isAfter(parseISO(entry.date), weekStart));
  const recent = breaks.slice(0, 8);

  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] font-medium leading-none text-snoozely-text">Breaks</h2>
          <p className="mt-1.5 text-[12.5px] text-snoozely-muted">
            {weekBreaks.length
              ? `${weekBreaks.length} this week · ${formatMinutes(sumBy(weekBreaks, 'duration_minutes'))}`
              : 'No breaks recorded this week'}
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={onLog}>Log a break</Button>
      </div>

      {recent.length === 0 ? (
        <div className="mt-6 flex flex-col items-center py-4 text-center">
          <Leaf className="h-8 w-8 text-snoozely-muted-soft" strokeWidth={1.2} aria-hidden="true" />
          <p className="mt-3 text-[13px] text-snoozely-muted">No breaks logged yet.</p>
          <p className="mt-1 text-[12px] text-snoozely-muted-soft">
            A step away, a stretch or a quiet minute counts.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-snoozely-border/70">
          {recent.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium text-snoozely-text">
                  {labelFor(BREAK_TYPES, entry.break_type)}
                </p>
                <p className="mt-0.5 text-[12px] tabular-nums text-snoozely-muted">
                  {format(parseISO(entry.date), 'EEE, MMM d')}
                  {clockLabel(entry.start_time) ? ` · ${clockLabel(entry.start_time)}` : ''}
                  {' · '}
                  {formatMinutes(entry.duration_minutes)}
                </p>
                {entry.notes && (
                  <p className="mt-1 line-clamp-2 text-[12px] text-snoozely-muted-soft">{entry.notes}</p>
                )}
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => onEdit(entry)}
                  aria-label={`Edit ${labelFor(BREAK_TYPES, entry.break_type)} on ${format(parseISO(entry.date), 'MMM d')}`}
                  className="icon-btn border-0 bg-transparent"
                >
                  <Pencil className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(entry)}
                  aria-label={`Delete ${labelFor(BREAK_TYPES, entry.break_type)} on ${format(parseISO(entry.date), 'MMM d')}`}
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
            <AlertDialogTitle className="text-snoozely-text">Delete this break?</AlertDialogTitle>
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
