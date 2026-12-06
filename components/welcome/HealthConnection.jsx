import React from 'react';
import { Apple, Footprints, Leaf, Moon } from 'lucide-react';
import { BotanicalSprig } from '@/components/botanical/Botanical';
import Reveal from '@/components/welcome/Reveal';

const PILLARS = [
  {
    Icon: Footprints,
    title: 'Activity',
    copy: 'Steps and movement gathered into one steady picture of your day.',
  },
  {
    Icon: Moon,
    title: 'Sleep',
    copy: 'Nights, naps and bedtimes, read as patterns rather than numbers.',
  },
  {
    Icon: Apple,
    title: 'Nutrition',
    copy: 'Meals and water, logged in seconds and easy to understand.',
  },
  {
    Icon: Leaf,
    title: 'Wellness',
    copy: 'How you actually feel, kept alongside everything else.',
  },
];

export default function HealthConnected() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-16 lg:px-10 lg:py-24">
      <Reveal className="max-w-2xl">
        <div className="flex items-center gap-3">
          <BotanicalSprig className="h-5 w-14 text-olive/60" />
          <p className="eyebrow">One quiet place</p>
        </div>
        <h2 className="mt-4 font-display text-[2.1rem] leading-[1.08] text-charcoal sm:text-[2.7rem]">
          Your Health, Connected
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-snoozely-muted">
          Sleep, movement, food and how you feel are rarely separate. Nora keeps them together, so
          the picture stays whole.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
        {PILLARS.map(({ Icon, title, copy }, index) => (
          <Reveal key={title} delay={index * 0.07} className="h-full">
            <article className="h-full rounded-3xl border border-snoozely-border bg-ivory p-6 transition-colors hover:border-sage">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sage/25 text-forest">
                <Icon className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <h3 className="mt-5 font-display text-lg text-charcoal">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-snoozely-muted">{copy}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
