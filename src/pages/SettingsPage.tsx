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
    <AppLayout
      title="Settings & Profile"
      subtitle="Account context, persistence mode, and engine config"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="brutal-card-static bg-[#7ED957] px-4 py-3 text-sm font-bold text-[#111111]"
          >
            {notice}
          </div>
        )}

        <section className="brutal-card-static bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border-2 border-[#111111] bg-[#FFDE59] p-3 text-[#111111]">
                <UserIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase text-[#111111]">
                  {currentUser?.name ?? 'Guest Visitor'}
                </h2>
                <p className="text-xs font-medium text-[#333333]">
                  {currentUser
                    ? `${currentUser.email} · Role: ${currentUser.role.toUpperCase()}`
                    : 'Open Guest Mode'}
                </p>
                {currentUser?.department && (
                  <p className="text-xs font-extrabold text-[#111111]">{currentUser.department}</p>
                )}
              </div>
            </div>
            <Link
              to="/demo"
              className="brutal-btn bg-white px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
            >
              Switch Account
            </Link>
          </div>
        </section>

        <section className="brutal-card-static space-y-4 bg-white p-6">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-[#111111]" aria-hidden="true" />
            <h2 className="font-display text-base font-extrabold uppercase text-[#111111]">
              Data Persistence Mode
            </h2>
          </div>

          <div className="rounded-lg border-2 border-[#111111] bg-[#FDFBF7] p-4 text-sm text-[#111111]">
            <p className="font-extrabold">
              Active Storage:{' '}
              {isDemoMode
                ? 'Local Demo Mode (Browser localStorage)'
                : 'Supabase PostgreSQL Connected'}
            </p>
            <p className="mt-1 text-xs font-medium leading-relaxed text-[#333333]">
              {isDemoMode
                ? 'Complaints, status updates, and analytics persist in your browser across page refreshes locally.'
                : 'Connected to Supabase PostgreSQL with Row Level Security policies enabled.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportJson}
              className="brutal-btn inline-flex items-center gap-2 bg-[#FFDE59] px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export Issues JSON ({issues.length})
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              className="brutal-btn inline-flex items-center gap-2 bg-[#FF5757] px-4 py-2 text-xs font-extrabold uppercase text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Demo Dataset
            </button>
          </div>
        </section>

        <section className="brutal-card-static space-y-4 bg-white p-6">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-[#111111]" aria-hidden="true" />
            <h2 className="font-display text-base font-extrabold uppercase text-[#111111]">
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
                className="flex items-center justify-between rounded-lg border-2 border-[#111111] bg-[#FDFBF7] px-3.5 py-2.5 text-xs"
              >
                <span className="font-bold text-[#111111]">{w.name}</span>
                <span className="font-extrabold text-[#111111]">{w.weight}</span>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border-2 border-[#111111] bg-[#FDFBF7] p-3 text-xs font-medium text-[#222222]">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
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
