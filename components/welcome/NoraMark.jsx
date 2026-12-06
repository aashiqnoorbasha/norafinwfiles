import React from 'react';

/** The Nora leaf mark: a single sprig, drawn in the current text colour. */
export default function NoraMark({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="currentColor" opacity="0.09" />
      <path d="M16 26V10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path
        d="M16 17.6c0-3.4 2.5-6.2 5.9-6.6.4 3.5-2.1 6.3-5.9 6.6Z"
        fill="currentColor"
      />
      <path
        d="M16 21.4c0-3-2.2-5.5-5.2-5.9-.3 3.1 1.9 5.6 5.2 5.9Z"
        fill="currentColor"
        opacity="0.62"
      />
    </svg>
  );
}
