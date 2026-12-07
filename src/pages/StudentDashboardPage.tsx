import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  PlusCircle,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { IssuesTable } from '../components/IssuesTable';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { DEMO_USERS } from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { formatRelativeTime } from '../utils/formatters';

export const StudentDashboardPage: React.FC = () => {
  const { currentUser, issues, updates } = useCampusFix();
  const activeUser = currentUser ?? DEMO_USERS[0];

  const myIssues = issues.filter((i) => i.reportedById === activeUser.id);
  const openCount = myIssues.filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Rejected'
  ).length;
  const resolvedCount = myIssues.filter((i) => i.status === 'Resolved').length;
  const criticalOrHighCount = myIssues.filter(
    (i) =>
      (i.priorityLevel === 'Critical' || i.priorityLevel === 'High') &&
      i.status !== 'Resolved' &&
      i.status !== 'Rejected'
  ).length;

  const myIssueIds = new Set(myIssues.map((i) => i.id));
  const recentUpdates = updates
    .filter((u) => myIssueIds.has(u.issueId))
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  return (
    <AppLayout
      title="Student & Faculty Portal"
      subtitle={`Welcome, ${activeUser.name} · ${activeUser.designation ?? activeUser.role}`}
    >
      <div className="space-y-6">
        {/* Quick CTA Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white shadow-sm">
          <div>
            <h2 className="text-lg font-bold">Spotted an issue on campus?</h2>
            <p className="mt-1 text-sm text-slate-300">
              Submit a report in 30 seconds — CampusFix automatically computes priority and routes
              it to the right maintenance team.
            </p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-400"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Report New Issue
          </Link>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="My Submitted Issues"
            value={myIssues.length}
            subtitle="Total reported by you"
            icon={ClipboardList}
            tone="indigo"
          />
          <StatCard
            title="Active / Pending"
            value={openCount}
            subtitle="Currently being tracked"
            icon={Clock}
            tone="warning"
          />
          <StatCard
            title="Critical / High Active"
            value={criticalOrHighCount}
            subtitle="Escalated for urgent SLA"
            icon={AlertCircle}
            tone="danger"
          />
          <StatCard
            title="Resolved"
            value={resolvedCount}
            subtitle="Completed & verified"
            icon={CheckCircle2}
            tone="success"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Recent My Issues */}
          <div className="space-y-3 lg:col-span-8">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">My Recent Complaints</h2>
              <Link
                to="/my-complaints"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
              >
                View All ({myIssues.length})
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <IssuesTable
              issues={myIssues.slice(0, 5)}
              showReporter={false}
              emptyTitle="No complaints reported yet"
              emptyDescription="Use the Report New Issue button above to log a campus maintenance problem."
            />
          </div>

          {/* Updates Feed */}
          <div className="space-y-3 lg:col-span-4">
            <h2 className="text-base font-bold text-slate-900">Updates from Staff &amp; Admin</h2>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              {recentUpdates.length === 0 ? (
                <p className="text-xs text-slate-500">No updates yet on your complaints.</p>
              ) : (
                <ul className="space-y-4">
                  {recentUpdates.map((u) => {
                    const parent = myIssues.find((i) => i.id === u.issueId);
                    return (
                      <li key={u.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={u.newStatus} />
                          <span className="text-[11px] text-slate-400">
                            {formatRelativeTime(u.createdAt)}
                          </span>
                        </div>
                        {parent && (
                          <Link
                            to={`/issues/${parent.id}`}
                            className="mt-1.5 block truncate text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            {parent.complaintId}: {parent.title}
                          </Link>
                        )}
                        <p className="mt-1 text-xs text-slate-600">{u.updateNote}</p>
                        <p className="mt-1 text-[11px] text-slate-400">By {u.updatedByName}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
