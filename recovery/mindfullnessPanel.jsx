import React, { useState } from 'react';
import { format, parseISO, startOfWeek, isAfter } from 'date-fns';
import { Pencil, Trash2, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  MINDFULNESS_ACTIVITIES,
  clockLabel,
  formatMinutes,
  labelFor,
  sumBy,
} from '@/lib/recovery';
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

export default function MindfulnessPanel({ sessions = [], onLog, onEdit, onDelete }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekSessions = sessions.filter((s) => isAfter(parseISO(s.date), weekStart));
  const recent = sessions.slice(0, 8);

  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] font-medium leading-none text-snoozely-text">
            Mindfulness
          </h2>
          <p className="mt-1.5 text-[12.5px] text-snoozely-muted">
            {sessions.length
              ? `${formatMinutes(sumBy(sessions, 'duration_minutes'))} recorded · ${formatMinutes(sumBy(weekSessions, 'duration_minutes'))} this week`
              : 'No sessions recorded yet'}
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={onLog}>Log a session</Button>
      </div>

      {recent.length === 0 ? (
        <div className="mt-6 flex flex-col items-center py-4 text-center">
          <Wind className="h-8 w-8 text-snoozely-muted-soft" strokeWidth={1.2} aria-hidden="true" />
          <p className="mt-3 text-[13px] text-snoozely-muted">Quiet minutes you spend are yours to record.</p>
          <p className="mt-1 text-[12px] text-snoozely-muted-soft">
            Log a session when you finish one, and it will appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-snoozely-border/70">
          {recent.map((session) => (
            <li key={session.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium text-snoozely-text">
                  {labelFor(MINDFULNESS_ACTIVITIES, session.activity)}
                </p>
                <p className="mt-0.5 text-[12px] tabular-nums text-snoozely-muted">
                  {format(parseISO(session.date), 'EEE, MMM d')}
                  {clockLabel(session.start_time) ? ` · ${clockLabel(session.start_time)}` : ''}
                  {' · '}
                  {formatMinutes(session.duration_minutes)}
                </p>
                {session.notes && (
                  <p className="mt-1 line-clamp-2 text-[12px] text-snoozely-muted-soft">{session.notes}</p>
                )}
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => onEdit(session)}
                  aria-label={`Edit ${labelFor(MINDFULNESS_ACTIVITIES, session.activity)} on ${format(parseISO(session.date), 'MMM d')}`}
                  className="icon-btn border-0 bg-transparent"
                >
                  <Pencil className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(session)}
                  aria-label={`Delete ${labelFor(MINDFULNESS_ACTIVITIES, session.activity)} on ${format(parseISO(session.date), 'MMM d')}`}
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
            <AlertDialogTitle className="text-snoozely-text">Delete this session?</AlertDialogTitle>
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
