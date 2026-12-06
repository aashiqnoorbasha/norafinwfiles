import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format, subDays } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Moon, Plus, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import HeroCard from '@/components/sleep/HeroCard';
import DailyWellnessStrip from '@/components/health/DailyWellnessStrip';
import SleepChart from '@/components/sleep/SleepChart';
import InsightCard from '@/components/sleep/InsightCard';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import PullToRefresh from '@/components/PullToRefresh';
import { BotanicalSprig } from '@/components/botanical/Botanical';

export default function Dashboard() {
  useAlarmChecker();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [greeting, setGreeting] = useState('');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    base44.auth.me().then(user => {
      if (user?.full_name) {
        setUserName(user.full_name.split(' ')[0]);
      }
    }).catch(() => {});
  }, []);

  const { data: sleepLogs = [], isLoading } = useQuery({
    queryKey: ['sleepLogs'],
    queryFn: async () => {
      return base44.entities.SleepLog.list('-date', 30);
    }
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

  const todayLog = sleepLogs.find(log => log.date === today);
  const yesterdayLog = sleepLogs.find(log => log.date === yesterday);
  const hasAnyLogs = sleepLogs.length > 0;

  const heroLog = todayLog || yesterdayLog || sleepLogs[0];
  const showingYesterday = !todayLog && !!yesterdayLog;
  const hasYesterdayForDiff = !!(todayLog && yesterdayLog);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  if (!hasAnyLogs) {
    return (
      <PullToRefresh onRefresh={async () => { await queryClient.invalidateQueries({ queryKey: ['sleepLogs'] }); }}>
        <div className="flex flex-col items-center justify-center min-h-[72vh] text-center animate-fade-in">
          <BotanicalSprig className="mb-7 h-9 w-28 text-olive/60" />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="relative mb-8"
          >
            <div className="absolute inset-0 bg-sage/30 blur-3xl rounded-full" />
            <div className="relative p-8 rounded-full glass-elevated">
              <Moon className="w-16 h-16 text-indigo-400" strokeWidth={1} />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 240, damping: 24 }}
            className="mb-3 font-display text-[2rem] leading-tight text-snoozely-text"
          >
            Ready for your first night?
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 240, damping: 24 }}
            className="text-snoozely-muted text-sm leading-relaxed max-w-xs mb-8"
          >
            Start logging your sleep to unlock personalized insights and trends.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 240, damping: 24 }}
            whileTap={{ scale: 0.96 }}
          >
            <Link
              to={createPageUrl('LogSleep')}
              className="btn-liquid flex items-center gap-2 px-8 py-4 rounded-2xl font-medium"
            >
              <Plus className="w-5 h-5" strokeWidth={2} />
              Log Your First Sleep
            </Link>
          </motion.div>
        </div>
      </PullToRefresh>
    );
  }

  return (
    <PullToRefresh onRefresh={async () => { await queryClient.invalidateQueries({ queryKey: ['sleepLogs'] }); }}>
      <div className="space-y-5 animate-fade-in">
        <HeroCard
          log={heroLog}
          previousLog={hasYesterdayForDiff ? yesterdayLog : null}
          greeting={greeting}
          userName={userName}
          showingYesterday={showingYesterday}
        />

        <DailyWellnessStrip />

        <SleepChart
          sleepLogs={sleepLogs}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        <InsightCard sleepLogs={sleepLogs} />

        {!todayLog && (
          <motion.div
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 240, damping: 24 }}
          >
            <Link
              to={createPageUrl('LogSleep')}
              className="btn-liquid flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-medium"
            >
              <Plus className="w-5 h-5" strokeWidth={2} />
              Log Today's Sleep
            </Link>
          </motion.div>
        )}
      </div>
    </PullToRefresh>
  );
}
