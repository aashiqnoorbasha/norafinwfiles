import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import WelcomeNav from '@/components/welcome/WelcomeNav';
import PhoneShowcase from '@/components/welcome/PhoneShowcase';
import HealthConnected from '@/components/welcome/HealthConnected';
import IntelligenceSection from '@/components/welcome/IntelligenceSection';
import JourneySection from '@/components/welcome/JourneySection';
import WelcomeFooter from '@/components/welcome/WelcomeFooter';
import BotanicalCorner from '@/components/botanical/Botanical';

const HERO_CONTAINER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const HERO_ITEM = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export default function Welcome() {
  const reduce = useReducedMotion();

  return (
    <div className="min-h-screen bg-cream text-charcoal">
      <WelcomeNav />

      <main>
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-24 top-10 hidden h-[30rem] w-[30rem] rounded-full opacity-60 blur-3xl lg:block"
            style={{ background: 'radial-gradient(closest-side, hsl(var(--sage) / 0.35), transparent)' }}
          />
          <BotanicalCorner className="absolute -bottom-16 -left-20 h-[24rem] w-[24rem] opacity-50 sm:h-[30rem] sm:w-[30rem] sm:opacity-60" />
          <BotanicalCorner side="right" className="absolute -right-24 -top-16 hidden h-[34rem] w-[34rem] opacity-30 lg:block" />

          <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-14 lg:px-10 lg:pb-28 lg:pt-20">
            <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
              <motion.div
                className="relative"
                variants={HERO_CONTAINER}
                initial={reduce ? false : 'hidden'}
                animate="show"
              >
                <motion.div variants={HERO_ITEM} className="flex items-center gap-4">
                  <span className="h-px w-10 bg-olive/45" />
                  <p className="eyebrow">Personal health companion</p>
                </motion.div>
                <motion.h1
                  variants={HERO_ITEM}
                  className="mt-6 font-display text-[3.1rem] font-normal leading-[0.94] tracking-[-0.022em] text-charcoal sm:text-[4.2rem] lg:text-[5.1rem]"
                >
                  Your health,
                  <br />
                  understood.
                </motion.h1>
                <motion.p
                  variants={HERO_ITEM}
                  className="mt-6 font-display text-[1.45rem] leading-snug text-olive sm:text-[1.75rem]"
                >
                  Understand. Improve. Live healthier.
                </motion.p>
                <motion.p
                  variants={HERO_ITEM}
                  className="mt-5 max-w-xl text-[15px] leading-relaxed text-snoozely-muted sm:text-base"
                >
                  Meet Nora, your personal health companion. Bring your health information together,
                  understand your habits, and discover meaningful ways to improve your everyday
                  wellbeing.
                </motion.p>

                <motion.div
                  variants={HERO_ITEM}
                  className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
                >
                  <a
                    href="/demo"
                    className="btn-liquid inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium"
                  >
                    Explore Nora
                    <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                  </a>
                  <a
                    href="#features"
                    className="btn-glass inline-flex items-center justify-center rounded-full px-7 py-3.5 text-sm font-medium"
                  >
                    Discover Features
                  </a>
                </motion.div>

                <motion.p variants={HERO_ITEM} className="mt-5 text-xs text-snoozely-muted">
                  No account needed to explore. The demo uses sample data only.
                </motion.p>
              </motion.div>

              <PhoneShowcase />
            </div>
          </div>
        </section>

        <HealthConnected />
        <IntelligenceSection />
        <JourneySection />
      </main>

      <WelcomeFooter />
    </div>
  );
}
