import React from 'react';
import { Camera, ImagePlus, Sparkles } from 'lucide-react';

export default function ScanPreview({ src, onRetake, onReplace, onAnalyze }) {
  return (
    <section className="glass-primary rounded-3xl p-3">
      <div className="overflow-hidden rounded-2xl bg-snoozely-muted/10">
        <img src={src} alt="Meal preview" className="w-full max-h-[46vh] object-cover" />
      </div>

      <p className="mt-3 px-2 text-[11px] text-snoozely-muted font-light leading-relaxed">
        Keep the whole plate in frame and well lit. Nora reads only what is visible.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={onRetake} className="btn-glass py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5">
          <Camera className="w-3.5 h-3.5" strokeWidth={1.8} />
          Retake
        </button>
        <button onClick={onReplace} className="btn-glass py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5">
          <ImagePlus className="w-3.5 h-3.5" strokeWidth={1.8} />
          Replace
        </button>
      </div>

      <button
        onClick={onAnalyze}
        className="btn-liquid mt-2 w-full py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4" strokeWidth={2} />
        Analyze meal
      </button>
    </section>
  );
}
