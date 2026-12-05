import React from 'react';
import { Star } from 'lucide-react';

export default function QualitySelector({ value, onChange }) {
  const labels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];
  
  return (
    <div className="space-y-3">
      <label className="text-snoozely-muted text-sm">Sleep Quality</label>
      <div className="flex items-center justify-center gap-3 py-4">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => onChange(rating)}
            className={`p-2 rounded-xl transition-all duration-300 ${
              value >= rating
                ? 'text-amber-400 scale-110'
                : 'text-snoozely-muted/40 hover:text-snoozely-muted'
            }`}
          >
            <Star
              className={`w-8 h-8 transition-all ${
                value >= rating ? 'fill-amber-400' : ''
              }`}
              strokeWidth={1.5}
            />
          </button>
        ))}
      </div>
      <p className={`text-center text-sm transition-all duration-300 ${
        value ? 'text-amber-400' : 'text-snoozely-muted'
      }`}>
        {value ? labels[value] : 'Tap to rate'}
      </p>
    </div>
  );
}
