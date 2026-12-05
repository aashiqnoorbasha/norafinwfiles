import React from 'react';

export default function ReviewRow({ label, needsConfirm, children }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label className="text-snoozely-muted text-xs uppercase tracking-wider font-medium">{label}</label>
        {needsConfirm && (
          <span className="text-[10px] text-amber-400/80 font-light">Needs confirmation</span>
        )}
      </div>
      {children}
    </div>
  );
}
