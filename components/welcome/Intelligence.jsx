import React from 'react';
import { Compass, MessageCircle, Sparkles } from 'lucide-react';
import { BotanicalSprig } from '@/components/botanical/Botanical';
import Reveal from '@/components/welcome/Reveal';

const CAPABILITIES = [
  {
    Icon: Sparkles,
    title: 'Personalized insights',
    copy: 'Nora reads your own nights and days, then points out what is quietly changing.',
  },
  {
    Icon: Compass,
    title: 'Contextual recommendations',
    copy: 'Suggestions arrive with the reason behind them, so they are easy to trust or ignore.',
  },
  {
    Icon: MessageCircle,
    title: 'Conversational AI assistance',
    copy: 'Ask a question in plain language, or simply say what happened and let Nora log it.',
  },
];

export default function IntelligenceSection() {
  return (
    <section id="about" className="scroll-mt-20 border-y border-snoozely-border/70 bg-ivory/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-10 lg:py-24">
        <Reveal>
          <div className="flex items-center gap-3">
            <BotanicalSprig className="h-5 w-14 text-olive/60" />
            <p className="eyebrow">Considered, not clinical</p>
          </div>
          <h2 className="mt-4 font-display text-[2.1rem] leading-[1.08] text-charcoal sm:text-[2.7rem]">
            Intelligence That Understands You
          </h2>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-snoozely-muted">
            Nora is built to feel calm. It notices, explains gently, and never turns your health
            into a scoreboard.
          </p>
        </Reveal>

        <div>
          {CAPABILITIES.map(({ Icon, title, copy }, index) => (
            <Reveal
              key={title}
              delay={index * 0.08}
              className={`flex gap-5 py-6 ${index === 0 ? '' : 'border-t border-snoozely-border/80'}`}
            >
              <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-snoozely-border text-forest">
                <Icon className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <div>
                <h3 className="font-display text-lg text-charcoal">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-snoozely-muted">{copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
