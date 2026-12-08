import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CampusFixProvider, useCampusFix } from './context/CampusFixContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { IssueDetailPage } from './pages/IssueDetailPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { SettingsPage } from './pages/SettingsPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';

const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((mod) => ({ default: mod.AnalyticsPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7]">
    <div className="brutal-card-static flex flex-col items-center gap-3 bg-white px-6 py-5">
      <div className="h-7 w-7 animate-spin rounded-full border-4 border-[#FFDE59] border-t-[#111111]" />
      <p className="font-display text-xs font-extrabold uppercase text-[#111111]">
        Loading CampusFix...
      </p>
    </div>
  </div>
);

const NotFoundPage: React.FC = () => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-[#FDFBF7] px-4 text-center">
    <div className="brutal-card-static bg-white p-8">
      <p className="font-mono text-sm font-extrabold text-[#FF5757]">404</p>
      <h1 className="font-display mt-2 text-2xl font-extrabold uppercase text-[#111111]">
        Page not found
      </h1>
      <p className="mt-1 text-sm font-medium text-[#444444]">
        The CampusFix route you requested does not exist.
      </p>
      <Link
        to="/"
        className="brutal-btn mt-5 inline-block bg-[#FFDE59] px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
      >
        Back to CampusFix Home
      </Link>
    </div>
  </main>
);

const AppRoutes: React.FC = () => {
  const { isLoading } = useCampusFix();

  if (isLoading) {
    return <RouteLoadingFallback />;
  }

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/demo" element={<LoginPage />} />
        <Route path="/guest" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/student" element={<StudentDashboardPage />} />
        <Route path="/report" element={<ReportIssuePage />} />
        <Route path="/my-complaints" element={<MyComplaintsPage />} />
        <Route path="/issues/:id" element={<IssueDetailPage />} />
        <Route path="/staff" element={<StaffDashboardPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <CampusFixProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </CampusFixProvider>
    </ErrorBoundary>
  );
}

export default App;
