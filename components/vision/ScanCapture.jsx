import React from 'react';
import { Camera, ImagePlus, ShieldCheck } from 'lucide-react';

export default function ScanCapture({ onCamera, onLibrary }) {
  return (
    <section className="glass-primary rounded-3xl p-6 text-center">
      <div className="mx-auto grid place-items-center w-16 h-16 rounded-2xl bg-snoozely-muted/10 text-indigo-400">
        <Camera className="w-7 h-7" strokeWidth={1.5} />
      </div>

      <h2 className="mt-4 text-lg font-light text-snoozely-text">Understand what's on your plate</h2>
      <p className="mt-2 text-sm text-snoozely-muted font-light leading-relaxed">
        Photograph your meal and Nora estimates the foods, portions and nutrition. You review and correct everything before it is saved.
      </p>

      <div className="mt-5 space-y-2.5">
        <button
          onClick={onCamera}
          className="btn-liquid w-full py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
        >
          <Camera className="w-4 h-4" strokeWidth={2} />
          Take a photo
        </button>
        <button
          onClick={onLibrary}
          className="btn-glass w-full py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
        >
          <ImagePlus className="w-4 h-4" strokeWidth={1.8} />
          Choose from photos
        </button>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-snoozely-muted font-light">
        <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.8} />
        Photos are stored privately and only visible to you.
      </p>
    </section>
  );
}
