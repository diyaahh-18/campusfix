import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, Download, RotateCcw, Shield, Sliders, User as UserIcon } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { PRIORITY_WEIGHTS } from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';

export const SettingsPage: React.FC = () => {
  const { currentUser, issues, isDemoMode, resetDemoData } = useCampusFix();
  const [notice, setNotice] = useState<string | null>(null);

  const handleResetDemo = () => {
    resetDemoData();
    setNotice('Demo dataset has been restored to its original 18 campus complaints.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(issues, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campusfix-issues-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice('Exported current complaint records as JSON.');
  };

  return (
    <AppLayout title="Settings & Profile" subtitle="Account context, persistence mode, and engine config">
      <div className="mx-auto max-w-4xl space-y-6">
        {notice && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            {notice}
          </div>
        )}

        {/* Active User Profile */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-navy-900 p-3 text-white">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {currentUser?.name ?? 'Guest Demo Visitor'}
                </h2>
                <p className="text-xs text-slate-500">
                  {currentUser
                    ? `${currentUser.email} · Role: ${currentUser.role.toUpperCase()}`
                    : 'No demo persona selected yet'}
                </p>
                {currentUser?.department && (
                  <p className="text-xs font-medium text-indigo-600">{currentUser.department}</p>
                )}
              </div>
            </div>
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Switch Demo Persona
            </Link>
          </div>
        </section>

        {/* Data Persistence & Demo Controls */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Data Persistence Mode</h2>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">
              Active Storage:{' '}
              {isDemoMode
                ? 'Local Demo Mode (Browser localStorage)'
                : 'Supabase PostgreSQL Connected'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isDemoMode
                ? 'Supabase credentials are not configured in this deployment, so CampusFix operates in full-featured Local Demo Mode. All complaints, status updates, and analytics persist in your browser across page refreshes, but are local to your browser session rather than shared across devices.'
                : 'Connected to Supabase PostgreSQL with Row Level Security policies enabled.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              Export Issues JSON ({issues.length})
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Dataset
            </button>
          </div>
        </section>

        {/* Priority Engine Transparency */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Priority Engine Scoring Specification
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { name: 'Safety Risk', weight: `${PRIORITY_WEIGHTS.safetyRisk * 100}%` },
              { name: 'People Affected', weight: `${PRIORITY_WEIGHTS.peopleAffected * 100}%` },
              { name: 'Urgency', weight: `${PRIORITY_WEIGHTS.urgency * 100}%` },
              { name: 'Operational Impact', weight: `${PRIORITY_WEIGHTS.operationalImpact * 100}%` },
              { name: 'Recurrence & Duplicates', weight: `${PRIORITY_WEIGHTS.recurrence * 100}%` },
            ].map((w) => (
              <div
                key={w.name}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-slate-700">{w.name}</span>
                <span className="font-bold text-indigo-600">{w.weight}</span>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <span>
              Thresholds: 80–100 Critical · 60–79 High · 35–59 Medium · 0–34 Low. Any immediate
              human safety threat triggers Critical override.
            </span>
          </div>
        </section>
      </div>
    </AppLayout>
  );
};
