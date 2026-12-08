import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  Repeat,
  ShieldAlert,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { DEFAULT_FILTERS, IssueFiltersBar } from '../components/IssueFiltersBar';
import { IssuesTable } from '../components/IssuesTable';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatCard } from '../components/StatCard';
import { useCampusFix } from '../context/CampusFixContext';
import {
  computeDashboardMetrics,
  computeDepartmentWorkload,
  computeRecurringHotspots,
  filterIssues,
} from '../engine/analyticsEngine';
import { IssueFilters } from '../types/campusfix';
import { formatDurationHours } from '../utils/formatters';

export const AdminDashboardPage: React.FC = () => {
  const { currentUser, issues, loginAsUser } = useCampusFix();
  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS);

  const metrics = useMemo(() => computeDashboardMetrics(issues), [issues]);
  const workload = useMemo(() => computeDepartmentWorkload(issues), [issues]);
  const hotspots = useMemo(() => computeRecurringHotspots(issues), [issues]);

  const sortedIssues = useMemo(
    () =>
      filterIssues(issues, filters)
        .slice()
        .sort((a, b) => b.priorityScore - a.priorityScore),
    [issues, filters]
  );

  if (currentUser && currentUser.role !== 'admin') {
    return (
      <AppLayout title="Campus Administrator Console">
        <div className="brutal-card-static bg-[#FFDE59] p-6 text-sm text-[#111111]">
          <p className="font-display text-base font-extrabold uppercase">
            Switch to Admin View
          </p>
          <p className="mt-1 font-medium">
            You are currently previewing as <strong>{currentUser.name}</strong> ({currentUser.role}).
            Switch directly to the Campus Administrator demo account to manage assignments and
            priority overrides.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => loginAsUser('usr-admin-1')}
              className="brutal-btn bg-[#7ED957] px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
            >
              1-Click Switch to Admin Account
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
      title="Campus Operations Command"
      subtitle="Real-time triage, department workload, and recurring infrastructure monitoring"
    >
      <div className="space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <StatCard
            title="Total Complaints"
            value={metrics.total}
            subtitle="All logged reports"
            icon={ClipboardList}
            tone="indigo"
          />
          <StatCard
            title="Pending Queue"
            value={metrics.pending}
            subtitle="Awaiting resolution"
            icon={Clock}
          />
          <StatCard
            title="Critical Active"
            value={metrics.critical}
            subtitle="Immediate safety/SLA"
            icon={ShieldAlert}
            tone="danger"
          />
          <StatCard
            title="High Priority"
            value={metrics.highPriority}
            subtitle="Same-day attention"
            icon={Flame}
            tone="warning"
          />
          <StatCard
            title="Resolved"
            value={metrics.resolved}
            subtitle={`${metrics.resolutionRate}% resolution rate`}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="Avg Resolution"
            value={formatDurationHours(metrics.avgResolutionHours)}
            subtitle="Mean turnaround"
            icon={BarChart3}
          />
        </div>

        {/* Department Workload & Recurring Problems */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="brutal-card-static bg-white p-5 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#111111] pb-3">
              <div>
                <h2 className="font-display text-base font-extrabold uppercase text-[#111111]">
                  Department Workload
                </h2>
                <p className="text-xs font-medium text-[#333333]">
                  Live open backlog, high-priority load, and turnaround vs SLA
                </p>
              </div>
              <Link
                to="/analytics"
                className="text-xs font-extrabold uppercase text-[#111111] underline"
              >
                Full Analytics →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y-2 divide-[#111111] text-left text-xs">
                <thead>
                  <tr className="text-[#111111]">
                    <th className="py-2 pr-3 font-extrabold uppercase">Department</th>
                    <th className="px-3 py-2 font-extrabold uppercase">Open</th>
                    <th className="px-3 py-2 font-extrabold uppercase">Crit/High</th>
                    <th className="px-3 py-2 font-extrabold uppercase">Resolved</th>
                    <th className="pl-3 py-2 font-extrabold uppercase">Avg Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111111]/15">
                  {workload.map((row) => (
                    <tr key={row.department}>
                      <td className="py-2.5 pr-3 font-bold text-[#111111]">{row.department}</td>
                      <td className="px-3 py-2.5 font-extrabold text-[#111111]">{row.open}</td>
                      <td className="px-3 py-2.5">
                        {row.criticalOrHigh > 0 ? (
                          <span className="inline-flex items-center rounded-full border-2 border-[#111111] bg-[#FF5757] px-2 py-0.5 font-extrabold text-white">
                            {row.criticalOrHigh}
                          </span>
                        ) : (
                          <span className="font-medium text-[#333333]">0</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-extrabold text-[#14532D]">{row.resolved}</td>
                      <td className="pl-3 py-2.5 font-medium text-[#333333]">
                        {formatDurationHours(row.avgResolutionHours)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recurring Hotspots */}
          <div className="brutal-card-static bg-white p-5 lg:col-span-5">
            <div className="mb-4 flex items-center gap-2 border-b-2 border-[#111111] pb-3">
              <div className="rounded-lg border-2 border-[#111111] bg-[#FFDE59] p-2 text-[#111111]">
                <Repeat className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase text-[#111111]">
                  Recurring Problem Hotspots
                </h2>
                <p className="text-xs font-medium text-[#333333]">
                  Buildings with repeated complaints in the same category
                </p>
              </div>
            </div>

            {hotspots.length === 0 ? (
              <p className="text-xs font-medium text-[#333333]">
                No recurring clusters detected yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {hotspots.map((spot) => (
                  <li
                    key={spot.key}
                    className="flex items-center justify-between gap-3 rounded-lg border-2 border-[#111111] bg-[#FDFBF7] p-3"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-[#111111]">{spot.location}</p>
                      <p className="text-[11px] font-medium text-[#333333]">
                        {spot.category} · {spot.count} reports ({spot.unresolvedCount} active)
                      </p>
                    </div>
                    <PriorityBadge level={spot.highestPriority} />
                  </li>
                ))}
              </ul>
            )}

            {metrics.critical > 0 && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border-2 border-[#111111] bg-[#FF5757] p-3 text-xs font-bold text-white">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>{metrics.critical}</strong> active critical complaint(s) require immediate
                  dispatch verification.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* All Issues Queue */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-extrabold uppercase text-[#111111]">
              All Campus Complaints ({sortedIssues.length})
            </h2>
            <span className="text-xs font-bold text-[#333333]">
              Sorted by Priority Score (highest first)
            </span>
          </div>
          <IssueFiltersBar filters={filters} onChange={setFilters} />
          <IssuesTable issues={sortedIssues} actionLabel="Manage" />
        </section>
      </div>
    </AppLayout>
  );
};
