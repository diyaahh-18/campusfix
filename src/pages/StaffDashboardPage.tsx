import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Flame,
  Wrench,
  ShieldAlert,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { DEFAULT_FILTERS, IssueFiltersBar } from '../components/IssueFiltersBar';
import { IssuesTable } from '../components/IssuesTable';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { DEMO_USERS } from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { computeDashboardMetrics, filterIssues } from '../engine/analyticsEngine';
import { Issue, IssueFilters, IssueStatus } from '../types/campusfix';
import { formatDurationHours } from '../utils/formatters';

export const StaffDashboardPage: React.FC = () => {
  const { currentUser, issues, updateIssueStatus, loginAsUser } = useCampusFix();
  const activeStaff =
    currentUser?.role === 'staff'
      ? currentUser
      : DEMO_USERS.find((u) => u.role === 'staff')!;

  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS);
  const [quickIssue, setQuickIssue] = useState<Issue | null>(null);
  const [quickStatus, setQuickStatus] = useState<IssueStatus>('In Progress');
  const [quickNote, setQuickNote] = useState('');
  const [quickFeedback, setQuickFeedback] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!quickIssue) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickIssue(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickIssue]);

  const deptIssues = useMemo(() => {
    return issues
      .filter((i) => i.assignedDepartment === activeStaff.department)
      .slice()
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [issues, activeStaff.department]);

  const metrics = useMemo(() => computeDashboardMetrics(deptIssues), [deptIssues]);
  const filtered = useMemo(() => filterIssues(deptIssues, filters), [deptIssues, filters]);

  const openUrgentQueue = deptIssues.filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Rejected'
  );

  const handleQuickUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickIssue || isUpdating) return;
    setQuickFeedback(null);
    setIsUpdating(true);
    try {
      await updateIssueStatus(quickIssue.id, quickStatus, quickNote);
      setQuickNote('');
      setQuickIssue(null);
    } catch (err) {
      setQuickFeedback(err instanceof Error ? err.message : 'Unable to update issue.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (currentUser && currentUser.role !== 'staff' && currentUser.role !== 'admin') {
    return (
      <AppLayout title="Maintenance Staff Queue">
        <div className="brutal-card-static bg-[#FFDE59] p-6 text-sm text-[#111111]">
          <p className="font-display text-base font-extrabold uppercase">
            Switch to Maintenance Staff View
          </p>
          <p className="mt-1 font-medium">
            You are currently previewing as <strong>{currentUser.name}</strong> ({currentUser.role}).
            Switch directly to a Maintenance Staff demo account to manage department work queues.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => loginAsUser('usr-staff-elec')}
              className="brutal-btn bg-[#7ED957] px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
            >
              1-Click Switch to Electrical Staff
            </button>
            <Link
              to="/demo"
              className="brutal-btn bg-white px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
            >
              All Guest / Demo Accounts
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Maintenance Staff Queue"
      subtitle={`${activeStaff.name} · ${activeStaff.department}`}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Department Open Queue"
            value={metrics.pending}
            subtitle={`Assigned to ${activeStaff.department}`}
            icon={Wrench}
            tone="indigo"
          />
          <StatCard
            title="Critical / High Priority"
            value={metrics.critical + metrics.highPriority}
            subtitle="Requires urgent SLA action"
            icon={Flame}
            tone="danger"
          />
          <StatCard
            title="Resolved by Dept"
            value={metrics.resolved}
            subtitle={`${metrics.resolutionRate}% completion rate`}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="Avg Dept Resolution"
            value={formatDurationHours(metrics.avgResolutionHours)}
            subtitle="Measured across resolved issues"
            icon={Clock}
          />
        </div>

        {/* Urgent Action Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold uppercase text-[#111111]">
              Active Work Items (Ranked by Priority Score)
            </h2>
            <span className="text-xs font-bold text-[#333333]">{openUrgentQueue.length} open</span>
          </div>

          {openUrgentQueue.length === 0 ? (
            <div className="brutal-card-static bg-[#7ED957] p-5 text-sm font-bold text-[#111111]">
              All complaints assigned to {activeStaff.department} are resolved.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {openUrgentQueue.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="brutal-card-static flex flex-col justify-between bg-white p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#111111]">
                        {item.complaintId}
                      </span>
                      <div className="flex items-center gap-2">
                        <PriorityBadge
                          level={item.priorityLevel}
                          score={item.priorityScore}
                          safetyOverride={item.safetyOverride}
                          showScore
                        />
                        <StatusBadge status={item.status} />
                      </div>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-extrabold text-[#111111]">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-[#333333]">
                      {item.description}
                    </p>
                    <p className="mt-2 text-xs font-bold text-[#111111]">
                      Location: {item.location}
                      {item.specificArea ? ` (${item.specificArea})` : ''}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#333333]">
                      {item.suggestedResponseSla}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#111111]/15 pt-3">
                    <Link
                      to={`/issues/${item.id}`}
                      className="text-xs font-extrabold uppercase text-[#111111] underline"
                    >
                      View Full Context →
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickIssue(item);
                        setQuickStatus(item.status === 'In Progress' ? 'Resolved' : 'In Progress');
                        setQuickFeedback(null);
                      }}
                      className="brutal-btn bg-[#FFDE59] px-3 py-1.5 text-xs font-extrabold uppercase text-[#111111]"
                    >
                      Quick Update
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Update Modal */}
        {quickIssue && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <form
              onSubmit={handleQuickUpdate}
              className="brutal-card-static w-full max-w-md space-y-4 bg-white p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-extrabold text-[#111111]">
                    {quickIssue.complaintId}
                  </span>
                  <h3 id="quick-modal-title" className="font-display text-base font-extrabold text-[#111111]">
                    {quickIssue.title}
                  </h3>
                </div>
                {quickIssue.safetyOverride && (
                  <ShieldAlert className="h-5 w-5 shrink-0 text-[#FF5757]" aria-hidden="true" />
                )}
              </div>

              {quickFeedback && (
                <p role="alert" className="rounded-lg border-2 border-[#111111] bg-[#FF5757] p-2.5 text-xs font-bold text-white">
                  {quickFeedback}
                </p>
              )}

              <div>
                <label htmlFor="quick-status" className="block text-xs font-extrabold uppercase text-[#111111]">
                  Update Status
                </label>
                <select
                  id="quick-status"
                  value={quickStatus}
                  onChange={(e) => setQuickStatus(e.target.value as IssueStatus)}
                  className="brutal-input mt-1 w-full px-3 py-2 text-sm font-bold"
                >
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label htmlFor="quick-note" className="block text-xs font-extrabold uppercase text-[#111111]">
                  Progress / Resolution Note
                </label>
                <textarea
                  id="quick-note"
                  rows={3}
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="Describe action taken or resolution verification..."
                  className="brutal-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickIssue(null)}
                  className="brutal-btn bg-white px-3.5 py-2 text-xs font-extrabold uppercase text-[#111111]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="brutal-btn bg-[#7ED957] px-4 py-2 text-xs font-extrabold uppercase text-[#111111] disabled:opacity-60"
                >
                  {isUpdating ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Full Department Table */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">All Department Complaints</h2>
          <IssueFiltersBar filters={filters} onChange={setFilters} hideDepartmentFilter />
          <IssuesTable issues={filtered} showDepartment={false} actionLabel="Update" />
        </section>
      </div>
    </AppLayout>
  );
};
