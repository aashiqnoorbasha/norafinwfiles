import React from 'react';

/** A quiet device shell. The screen inside is real markup, not an image. */
export default function PhoneFrame({ children, className = '' }) {
  return (
    <div
      className={`relative rounded-[2.4rem] bg-snoozely-text p-[5px] shadow-[0_36px_70px_-38px_rgba(32,61,48,0.5)] ${className}`}
    >
      <div className="relative overflow-hidden rounded-[2.05rem] bg-cream">
        <span className="absolute left-1/2 top-[6px] z-10 h-[3px] w-10 -translate-x-1/2 rounded-full bg-snoozely-text/25" />
        {children}
      </div>
    </div>
  );
}
