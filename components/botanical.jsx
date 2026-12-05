import React from 'react';

/**
 * Fine botanical line art. Everything is stroke-only and inherits its colour,
 * so a spray can sit quietly on cream, ivory or a tinted section without
 * competing with text, charts or health data.
 */

const LEAF = 'M0 0C13 -8 36 -11 58 0C36 11 13 8 0 0Z';
const VEIN = 'M4 0C22 -1.2 40 -0.8 54 0';

const TONES = {
  olive: 'text-olive',
  sage: 'text-sage',
  forest: 'text-forest',
};

function Leaf({ x, y, rotate = 0, scale = 1, opacity = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
      <path d={LEAF} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <path d={VEIN} fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.65" />
    </g>
  );
}

/** A tall spray for page corners. Mirror it with side="right". */
export default function BotanicalCorner({ side = 'left', tone = 'olive', className = '' }) {
  const flip = side === 'right' ? '-scale-x-100' : '';

  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none select-none ${TONES[tone] || TONES.olive} ${flip} ${className}`}
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M-6 320C48 306 96 276 126 226C158 172 156 106 122 52C114 39 106 28 96 18" strokeWidth="1.2" />
        <path d="M-10 316C34 304 62 288 84 262" strokeWidth="1" opacity="0.8" />
      </g>

      <Leaf x={30} y={306} rotate={-20} scale={0.95} />
      <Leaf x={72} y={282} rotate={-28} scale={0.95} />
      <Leaf x={104} y={248} rotate={-38} scale={0.9} />
      <Leaf x={126} y={206} rotate={-50} scale={0.85} />
      <Leaf x={138} y={158} rotate={-64} scale={0.78} />
      <Leaf x={140} y={110} rotate={-78} scale={0.68} />
      <Leaf x={130} y={66} rotate={-94} scale={0.58} />

      <Leaf x={46} y={300} rotate={158} scale={0.7} opacity={0.9} />
      <Leaf x={86} y={268} rotate={146} scale={0.72} opacity={0.9} />
      <Leaf x={114} y={228} rotate={132} scale={0.66} opacity={0.9} />
      <Leaf x={132} y={180} rotate={118} scale={0.6} opacity={0.9} />

      <Leaf x={30} y={304} rotate={-34} scale={0.5} opacity={0.85} />
      <Leaf x={62} y={280} rotate={-52} scale={0.45} opacity={0.85} />
      <Leaf x={112} y={34} rotate={-60} scale={0.34} opacity={0.85} />
      <Leaf x={122} y={48} rotate={-110} scale={0.3} opacity={0.85} />
    </svg>
  );
}

/** A small sprig for section headers and empty states. */
export function BotanicalSprig({ tone = 'olive', className = '' }) {
  return (
    <svg
      viewBox="0 0 140 56"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none select-none ${TONES[tone] || TONES.olive} ${className}`}
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M2 54C34 48 62 38 86 22C100 12 112 6 132 4" strokeWidth="1.1" />
      </g>

      <Leaf x={24} y={48} rotate={-16} scale={0.38} />
      <Leaf x={46} y={42} rotate={-26} scale={0.42} />
      <Leaf x={68} y={33} rotate={-38} scale={0.4} />
      <Leaf x={88} y={23} rotate={-50} scale={0.34} />

      <Leaf x={34} y={44} rotate={160} scale={0.3} opacity={0.85} />
      <Leaf x={58} y={36} rotate={148} scale={0.3} opacity={0.85} />
    </svg>
  );
}
