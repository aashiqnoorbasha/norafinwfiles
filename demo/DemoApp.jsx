import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '@/Layout';
import DemoBanner from '@/components/demo/DemoBanner';
import { createDemoStore } from '@/lib/demo/store';
import { getDemoOverride, setDemoOverride } from '@/lib/demo/registry';
import { base44 } from '@/api/base44Client';

// Captured before the demo shadows the client, so the demo can hand a visitor
// over to the real platform login.
const realAuth = getDemoOverride() ? null : base44.auth;

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const LogSleep = lazy(() => import('@/pages/LogSleep'));
const History = lazy(() => import('@/pages/History'));
const Trends = lazy(() => import('@/pages/Trends'));
const Consistency = lazy(() => import('@/pages/Consistency'));
const QualityTrends = lazy(() => import('@/pages/QualityTrends'));
const EditSleepLog = lazy(() => import('@/pages/EditSleepLog'));
const Naps = lazy(() => import('@/pages/Naps'));
const Recovery = lazy(() => import('@/pages/Recovery'));
const Health = lazy(() => import('@/pages/Health'));
const Food = lazy(() => import('@/pages/Food'));
const MealScan = lazy(() => import('@/pages/MealScan'));
const MealScans = lazy(() => import('@/pages/MealScans'));
const MealScanDetail = lazy(() => import('@/pages/MealScanDetail'));
const SleepGoals = lazy(() => import('@/pages/SleepGoals'));
const Reminders = lazy(() => import('@/pages/Reminders'));
const Alarm = lazy(() => import('@/pages/Alarm'));
const SettingsPage = lazy(() => import('@/pages/Settings'));
const Support = lazy(() => import('@/pages/Support'));
const Resources = lazy(() => import('@/pages/Resources'));
const Integrations = lazy(() => import('@/pages/Integrations'));

// Install the in-memory backend before any demo screen asks for data.
function ensureDemo() {
  if (getDemoOverride()) return;
  setDemoOverride(
    createDemoStore({
      onLogin: (next) => {
        if (realAuth?.redirectToLogin) realAuth.redirectToLogin(next || '/');
        else window.location.assign(next || '/');
      },
    })
  );
}
ensureDemo();

const Fallback = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="h-7 w-7 animate-spin rounded-full border-2 border-snoozely-border border-t-forest" />
  </div>
);

export default function DemoApp() {
  ensureDemo();

  return (
    <div className="pt-9">
      <DemoBanner />
      <Layout currentPageName="Demo">
        <Suspense fallback={<Fallback />}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/trends" element={<Trends />} />
            <Route path="/consistency" element={<Consistency />} />
            <Route path="/quality-trends" element={<QualityTrends />} />
            <Route path="/history" element={<History />} />
            <Route path="/LogSleep" element={<LogSleep />} />
            <Route path="/edit-sleep-log/:id" element={<EditSleepLog />} />
            <Route path="/naps-and-rest" element={<Naps />} />
            <Route path="/recovery" element={<Recovery />} />
            <Route path="/health" element={<Health />} />
            <Route path="/food" element={<Food />} />
            <Route path="/meal-scan" element={<MealScan />} />
            <Route path="/meal-scans" element={<MealScans />} />
            <Route path="/meal-scans/:id" element={<MealScanDetail />} />
            <Route path="/sleep-goals" element={<SleepGoals />} />
            <Route path="/reminders" element={<Reminders />} />
            <Route path="/Alarm" element={<Alarm />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/support" element={<Support />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/integrations" element={<Integrations />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </div>
  );
}
