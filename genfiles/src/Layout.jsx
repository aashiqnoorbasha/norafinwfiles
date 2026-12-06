import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Moon, ChartNoAxesCombined, Plus, HeartPulse, Settings, Loader2 } from 'lucide-react';
import { useOnboardingCheck } from '@/hooks/useOnboardingCheck';
import { useEveningReminder } from '@/hooks/useEveningReminder';
import EveningReminderOverlay from '@/components/EveningReminderOverlay';
import LogActionSheet from '@/components/LogActionSheet';
import WaterGoalNotice from '@/components/health/WaterGoalNotice';
import NoraDock from '@/components/nora/NoraDock';
import HealthSideTab from '@/components/health/HealthSideTab';
import SleepTutorial from '@/components/tutorial/SleepTutorial';
import { motion } from 'framer-motion';
import PageTransitions from '@/components/PageTransitions';
import NoraMark from '@/components/welcome/NoraMark';
import BotanicalCorner from '@/components/botanical/Botanical';
import { isDemoActive } from '@/lib/demo/registry';

const SETTINGS_SUBROUTES = ['/settings', '/support', '/resources', '/reminders', '/integrations', '/sleep-goals', '/Alarm'];

function getTabRoot(pathname) {
  if (pathname === '/trends' || pathname.startsWith('/trends') || pathname === '/consistency' || pathname.startsWith('/consistency') || pathname === '/quality-trends' || pathname.startsWith('/quality-trends')) return '/trends';
  if (pathname === '/recovery' || pathname.startsWith('/recovery')) return '/recovery';
  if (pathname === '/naps-and-rest' || pathname.startsWith('/naps-and-rest')) return '/recovery';
  if (SETTINGS_SUBROUTES.includes(pathname)) return '/settings';
  return '/';
}

export default function Layout({ children }) {
  const onboardingStatus = useOnboardingCheck();
  const { reminder, dismiss: dismissReminder, snooze: snoozeReminder } = useEveningReminder();
  const location = useLocation();
  const navigate = useNavigate();
  const tabStacks = useRef({});
  const [logOpen, setLogOpen] = useState(false);

  const activeTab = getTabRoot(location.pathname);
  const demo = isDemoActive();

  if (onboardingStatus === 'loading') {
    return (
      <div className="min-h-screen app-canvas flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  const navItems = [
    { name: 'Sleep', path: '/', icon: Moon },
    { name: 'Trends', path: '/trends', icon: ChartNoAxesCombined },
    { name: 'Recovery', path: '/recovery', icon: HeartPulse },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleTabClick = (tabRoot) => {
    if (tabRoot === activeTab) {
      tabStacks.current[tabRoot] = tabRoot;
      navigate(tabRoot);
    } else {
      tabStacks.current[activeTab] = location.pathname;
      const saved = tabStacks.current[tabRoot] || tabRoot;
      navigate(saved);
    }
  };

  const renderTab = (item) => {
    const Icon = item.icon;
    const isActive = activeTab === item.path;
    return (
      <motion.button
        key={item.name}
        onClick={() => handleTabClick(item.path)}
        whileTap={{ scale: 0.92 }}
        transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className={`relative flex min-w-0 flex-col items-center justify-center gap-1 px-4 py-2.5 rounded-2xl transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
          isActive ? 'text-forest' : 'text-snoozely-muted hover:text-snoozely-text'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="nav-material"
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="absolute inset-0 rounded-2xl bg-sage/25 ring-1 ring-inset ring-forest/10 pointer-events-none"
            style={{ boxShadow: '0 6px 20px -16px hsl(var(--forest) / 0.35)' }}
          />
        )}
        <Icon className="w-6 h-6 relative z-10" strokeWidth={isActive ? 2.1 : 1.5} />
        <span className="text-[10px] tracking-wide font-medium relative z-10">{item.name}</span>
      </motion.button>
    );
  };

  return (
    <div className="min-h-screen app-canvas text-snoozely-text font-normal transition-theme overscroll-none">
      <BotanicalCorner
        side="right"
        className="fixed -right-20 -top-20 z-0 hidden h-[24rem] w-[24rem] opacity-20 lg:block"
      />
      <div className="relative z-10 max-w-lg mx-auto px-5 pb-28 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <div className="mb-5 flex items-center gap-2.5">
          <NoraMark size={28} />
          <span className="font-body text-[19px] font-semibold leading-none tracking-[-0.03em] text-forest">nora</span>
        </div>
        <PageTransitions>
          {children}
        </PageTransitions>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 glass-nav pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-lg mx-auto px-2">
          <div className="flex items-center justify-around py-2.5">
            {navItems.slice(0, 2).map(renderTab)}

            <motion.button
              whileTap={{ scale: 0.92 }}
              whileHover={{ scale: 1.04 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setLogOpen(true)}
              aria-label="Log something"
              aria-haspopup="dialog"
              className="btn-primary relative -mt-7 flex h-16 w-16 items-center justify-center rounded-full ring-4 ring-snoozely-bg"
            >
              <Plus className="h-7 w-7" strokeWidth={2} />
            </motion.button>

            {navItems.slice(2).map(renderTab)}
          </div>
        </div>
      </nav>

      <HealthSideTab />

      <LogActionSheet open={logOpen} onOpenChange={setLogOpen} />

      <NoraDock />

      <WaterGoalNotice />

      {!demo && <SleepTutorial />}

      {!demo && (
        <EveningReminderOverlay reminder={reminder} onDismiss={dismissReminder} onSnooze={snoozeReminder} />
      )}
    </div>
  );
}
