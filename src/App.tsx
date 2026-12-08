import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CampusFixProvider, useCampusFix } from './context/CampusFixContext';
import { LandingPage } from './pages/LandingPage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const IssueDetailPage = lazy(() =>
  import('./pages/IssueDetailPage').then((m) => ({ default: m.IssueDetailPage }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const MyComplaintsPage = lazy(() =>
  import('./pages/MyComplaintsPage').then((m) => ({ default: m.MyComplaintsPage }))
);
const ReportIssuePage = lazy(() =>
  import('./pages/ReportIssuePage').then((m) => ({ default: m.ReportIssuePage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const StaffDashboardPage = lazy(() =>
  import('./pages/StaffDashboardPage').then((m) => ({ default: m.StaffDashboardPage }))
);
const StudentDashboardPage = lazy(() =>
  import('./pages/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage }))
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
        <Route path="/home" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/demo" element={<LoginPage />} />
        <Route path="/guest" element={<LoginPage />} />
        <Route path="/signup" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/legal" element={<LegalPage doc="privacy" />} />
        <Route path="/legal/privacy" element={<LegalPage doc="privacy" />} />
        <Route path="/legal/privacy-notice" element={<LegalPage doc="privacy" />} />
        <Route path="/legal/terms" element={<LegalPage doc="terms" />} />
        <Route path="/privacy" element={<LegalPage doc="privacy" />} />
        <Route path="/terms" element={<LegalPage doc="terms" />} />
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
