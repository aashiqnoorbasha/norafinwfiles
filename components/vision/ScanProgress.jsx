import React from 'react';
import { Check, Loader2 } from 'lucide-react';

const STEPS = ['Uploading the photo', 'Finding the foods', 'Estimating nutrition'];

export default function ScanProgress({ step = 0, src }) {
  return (
    <section className="glass-primary rounded-3xl p-4">
      <div className="relative overflow-hidden rounded-2xl">
        {src && <img src={src} alt="Meal being analyzed" className="w-full max-h-[34vh] object-cover opacity-60" />}
        <div className="absolute inset-0 grid place-items-center bg-snoozely-bg/40 backdrop-blur-[2px]">
          <Loader2 className="w-7 h-7 text-indigo-400 animate-spin" />
        </div>
      </div>

      <ul className="mt-4 space-y-2.5">
        {STEPS.map((label, index) => {
          const done = index < step;
          const active = index === step;
          return (
            <li key={label} className="flex items-center gap-2.5">
              <span
                className={`grid place-items-center w-5 h-5 rounded-full flex-none ${
                  done ? 'bg-emerald-400/15 text-emerald-400' : active ? 'bg-indigo-500/15 text-indigo-400' : 'bg-snoozely-muted/10 text-snoozely-muted'
                }`}
              >
                {done ? (
                  <Check className="w-3 h-3" strokeWidth={2.4} />
                ) : active ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <span className="w-1 h-1 rounded-full bg-current" />
                )}
              </span>
              <span className={`text-xs font-light ${active || done ? 'text-snoozely-text' : 'text-snoozely-muted'}`}>{label}</span>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-[10px] text-snoozely-muted font-light">This usually takes a few seconds.</p>
    </section>
  );
}
