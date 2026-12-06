import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { ThemeProvider } from '@/lib/ThemeContext';

const PageNotFound = lazy(() => import('./lib/PageNotFound'));
const Welcome = lazy(() => import('./pages/Welcome'));
const DemoApp = lazy(() => import('./demo/DemoApp'));
const Alarm = lazy(() => import('./pages/Alarm'));
const AlarmRing = lazy(() => import('./pages/AlarmRing'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Trends = lazy(() => import('./pages/Trends'));
const SettingsPage = lazy(() => import('./pages/Settings'));
const SleepGoals = lazy(() => import('./pages/SleepGoals'));
const Naps = lazy(() => import('./pages/Naps'));
const Support = lazy(() => import('./pages/Support'));
const Resources = lazy(() => import('./pages/Resources'));
const Reminders = lazy(() => import('./pages/Reminders'));
const Integrations = lazy(() => import('./pages/Integrations'));
const Consistency = lazy(() => import('./pages/Consistency'));
const QualityTrends = lazy(() => import('./pages/QualityTrends'));
const EditSleepLog = lazy(() => import('./pages/EditSleepLog'));
const Health = lazy(() => import('./pages/Health'));
const Food = lazy(() => import('./pages/Food'));
const MealScan = lazy(() => import('./pages/MealScan'));
const MealScans = lazy(() => import('./pages/MealScans'));
const MealScanDetail = lazy(() => import('./pages/MealScanDetail'));
const Recovery = lazy(() => import('./pages/Recovery'));

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const PageFallback = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-7 h-7 border-2 border-snoozely-border border-t-forest rounded-full animate-spin" />
  </div>
);

// The public welcome page is the entry for signed-out visitors. The demo runs
// under /demo with its own in-memory data, and the platform login stays one
// click away so authentication can become the primary entry again later.
const IS_DEMO = typeof window !== 'undefined' &&
  (window.location.pathname === '/demo' || window.location.pathname.startsWith('/demo/'));

const PublicRoutes = () => (
  <Routes>
    <Route
      path="/"
      element={<Suspense fallback={<PageFallback />}><Welcome /></Suspense>}
    />
    <Route
      path="/welcome"
      element={<Suspense fallback={<PageFallback />}><Welcome /></Suspense>}
    />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>
    <Suspense fallback={<PageFallback />}>{children}</Suspense>
  </Layout>
  : <Suspense fallback={<PageFallback />}>{children}</Suspense>;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError?.type === 'user_not_registered') {
    return <UserNotRegisteredError />;
  }

  // Signed-out visitors see the public welcome page rather than a login wall.
  // Sign in and Get Started still route through the platform login.
  if (!isAuthenticated) {
    return <PublicRoutes />;
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <Page />
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/welcome" element={<Suspense fallback={<PageFallback />}><Welcome /></Suspense>} />
      <Route path="/Alarm" element={
        <LayoutWrapper currentPageName="Alarm">
          <Alarm />
        </LayoutWrapper>
      } />
      <Route path="/AlarmRing" element={<Suspense fallback={<PageFallback />}><AlarmRing /></Suspense>} />
      <Route path="/Onboarding" element={<Suspense fallback={<PageFallback />}><Onboarding /></Suspense>} />
      <Route path="/trends" element={
        <LayoutWrapper currentPageName="Trends">
          <Trends />
        </LayoutWrapper>
      } />
      <Route path="/consistency" element={
        <LayoutWrapper currentPageName="Consistency">
          <Consistency />
        </LayoutWrapper>
      } />
      <Route path="/quality-trends" element={
        <LayoutWrapper currentPageName="QualityTrends">
          <QualityTrends />
        </LayoutWrapper>
      } />
      <Route path="/settings" element={
        <LayoutWrapper currentPageName="Settings">
          <SettingsPage />
        </LayoutWrapper>
      } />
      <Route path="/sleep-goals" element={
        <LayoutWrapper currentPageName="SleepGoals">
          <SleepGoals />
        </LayoutWrapper>
      } />
      <Route path="/naps-and-rest" element={
        <LayoutWrapper currentPageName="Naps">
          <Naps />
        </LayoutWrapper>
      } />
      <Route path="/support" element={
        <LayoutWrapper currentPageName="Support">
          <Support />
        </LayoutWrapper>
      } />
      <Route path="/resources" element={
        <LayoutWrapper currentPageName="Resources">
          <Resources />
        </LayoutWrapper>
      } />
      <Route path="/reminders" element={
        <LayoutWrapper currentPageName="Reminders">
          <Reminders />
        </LayoutWrapper>
      } />
      <Route path="/integrations" element={
        <LayoutWrapper currentPageName="Integrations">
          <Integrations />
        </LayoutWrapper>
      } />
      <Route path="/edit-sleep-log/:id" element={
        <LayoutWrapper currentPageName="EditSleepLog">
          <EditSleepLog />
        </LayoutWrapper>
      } />
      <Route path="/health" element={
        <LayoutWrapper currentPageName="Health">
          <Health />
        </LayoutWrapper>
      } />
      <Route path="/food" element={
        <LayoutWrapper currentPageName="Food">
          <Food />
        </LayoutWrapper>
      } />
      <Route path="/meal-scan" element={
        <LayoutWrapper currentPageName="MealScan">
          <MealScan />
        </LayoutWrapper>
      } />
      <Route path="/meal-scans" element={
        <LayoutWrapper currentPageName="MealScans">
          <MealScans />
        </LayoutWrapper>
      } />
      <Route path="/meal-scans/:id" element={
        <LayoutWrapper currentPageName="MealScanDetail">
          <MealScanDetail />
        </LayoutWrapper>
      } />
      <Route path="/recovery" element={
        <LayoutWrapper currentPageName="Recovery">
          <Recovery />
        </LayoutWrapper>
      } />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClientInstance}>
          {IS_DEMO ? (
            <Router basename="/demo">
              <NavigationTracker />
              <Suspense fallback={<PageFallback />}>
                <DemoApp />
              </Suspense>
            </Router>
          ) : (
            <Router>
              <NavigationTracker />
              <AuthenticatedApp />
            </Router>
          )}
          <Toaster />
        </QueryClientProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App
