import React from 'react';
import { BookOpen, CalendarCheck, TrendingUp } from 'lucide-react';
import { BotanicalSprig } from '@/components/botanical/Botanical';
import Reveal from '@/components/welcome/Reveal';

const STEPS = [
  {
    Icon: CalendarCheck,
    title: 'Daily tracking',
    copy: 'A minute in the morning, a moment before bed. Small entries that stay honest.',
  },
  {
    Icon: TrendingUp,
    title: 'Progress over time',
    copy: 'Weeks and months, shown plainly so improvement is something you can see.',
  },
  {
    Icon: BookOpen,
    title: 'Health journal',
    copy: 'Notes, moods and meals kept together as a record of how your days actually went.',
  },
];

export default function JourneySection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 lg:px-10 lg:py-24">
      <Reveal className="max-w-2xl">
        <div className="flex items-center gap-3">
          <BotanicalSprig className="h-5 w-14 text-olive/60" />
          <p className="eyebrow">A longer view</p>
        </div>
        <h2 className="mt-4 font-display text-[2.1rem] leading-[1.08] text-charcoal sm:text-[2.7rem]">
          Your Personal Health Journey
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-snoozely-muted">
          Health is not a single good night. Nora keeps the thread between them, so a quiet week
          still tells you something useful.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-8 sm:grid-cols-3 lg:mt-14 lg:gap-12">
        {STEPS.map(({ Icon, title, copy }, index) => (
          <Reveal key={title} delay={index * 0.08}>
            <article className="border-t border-snoozely-border pt-6">
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5 text-olive" strokeWidth={1.5} />
                <span className="font-display text-sm text-snoozely-muted-soft">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg text-charcoal">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-snoozely-muted">{copy}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
