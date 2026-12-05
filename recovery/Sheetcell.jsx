import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

export default function SheetShell({ open, onOpenChange, title, description, children }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[92vh] overflow-y-auto rounded-t-3xl border-t border-snoozely-border p-0"
      >
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-snoozely-muted/30" aria-hidden="true" />
        <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
          <SheetHeader className="space-y-1 text-left">
            <SheetTitle className="font-display text-[24px] font-medium leading-tight text-snoozely-text">
              {title}
            </SheetTitle>
            {description && (
              <SheetDescription className="text-[13px] leading-relaxed text-snoozely-muted">
                {description}
              </SheetDescription>
            )}
          </SheetHeader>
          <div className="mt-5">{children}</div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
