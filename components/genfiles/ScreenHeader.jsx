import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ScreenHeader({ eyebrow, title, subtitle, onBack, showBack = true }) {
  const navigate = useNavigate();

  const handleBack = onBack ?? (() => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  });

  return (
    <div className="flex items-center gap-3 pt-2">
      {showBack && (
        <button
          onClick={handleBack}
          aria-label="Back"
          className="icon-btn -ml-1"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={1.6} />
        </button>
      )}
      <div className="min-w-0">
        {eyebrow && <p className="text-snoozely-muted text-sm tracking-wide">{eyebrow}</p>}
        <h1 className={`font-light text-snoozely-text ${showBack ? 'text-xl' : 'text-2xl mt-1'}`}>{title}</h1>
        {subtitle && <p className="text-snoozely-muted text-sm mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
