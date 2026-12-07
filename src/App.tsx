import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { CampusFixProvider, useCampusFix } from './context/CampusFixContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { IssueDetailPage } from './pages/IssueDetailPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { SettingsPage } from './pages/SettingsPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';

const NotFoundPage: React.FC = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
    <p className="font-mono text-sm font-bold text-indigo-600">404</p>
    <h1 className="mt-2 text-2xl font-bold text-slate-900">Page not found</h1>
    <p className="mt-1 text-sm text-slate-500">
      The CampusFix route you requested does not exist.
    </p>
    <Link
      to="/"
      className="mt-5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800"
    >
      Back to CampusFix Home
    </Link>
  </div>
);

const AppRoutes: React.FC = () => {
  const { isLoading } = useCampusFix();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-xs font-medium text-slate-500">Loading CampusFix workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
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
  );
};

export function App() {
  return (
    <CampusFixProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </CampusFixProvider>
  );
}

export default App;
