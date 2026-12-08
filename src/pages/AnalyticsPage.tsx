import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { AppLayout } from '../components/AppLayout';
import { DEFAULT_FILTERS, IssueFiltersBar } from '../components/IssueFiltersBar';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatCard } from '../components/StatCard';
import { useCampusFix } from '../context/CampusFixContext';
import {
  computeBuildingDistribution,
  computeCategoryDistribution,
  computeDailyTrend,
  computeDashboardMetrics,
  computeDepartmentWorkload,
  computePriorityDistribution,
  computeRecurringHotspots,
  filterIssues,
} from '../engine/analyticsEngine';
import { IssueFilters } from '../types/campusfix';
import { formatDurationHours } from '../utils/formatters';
import { BarChart3, CheckCircle2, Clock, Flame } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const { issues } = useCampusFix();
  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS);

  const filteredIssues = useMemo(() => filterIssues(issues, filters), [issues, filters]);
  const metrics = useMemo(() => computeDashboardMetrics(filteredIssues), [filteredIssues]);
  const categoryData = useMemo(
    () => computeCategoryDistribution(filteredIssues),
    [filteredIssues]
  );
  const buildingData = useMemo(
    () => computeBuildingDistribution(filteredIssues).slice(0, 8),
    [filteredIssues]
  );
  const priorityData = useMemo(
    () => computePriorityDistribution(filteredIssues),
    [filteredIssues]
  );
  const deptWorkload = useMemo(
    () => computeDepartmentWorkload(filteredIssues),
    [filteredIssues]
  );
  const dailyTrend = useMemo(() => computeDailyTrend(filteredIssues, 10), [filteredIssues]);
  const hotspots = useMemo(() => computeRecurringHotspots(filteredIssues), [filteredIssues]);

  return (
    <AppLayout
      title="Campus Analytics & Insights"
      subtitle="Dynamic operational intelligence calculated directly from live complaint data"
    >
      <div className="space-y-6">
        <IssueFiltersBar filters={filters} onChange={setFilters} />

        {/* Filtered KPI Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Filtered Complaints"
            value={metrics.total}
            subtitle="Matching current filters"
            icon={BarChart3}
            tone="indigo"
          />
          <StatCard
            title="Critical & High"
            value={metrics.critical + metrics.highPriority}
            subtitle="Active urgent queue"
            icon={Flame}
            tone="danger"
          />
          <StatCard
            title="Resolution Rate"
            value={`${metrics.resolutionRate}%`}
            subtitle={`${metrics.resolved} resolved`}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="Avg Resolution Time"
            value={formatDurationHours(metrics.avgResolutionHours)}
            subtitle="Across resolved issues"
            icon={Clock}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Categories */}
          <div className="brutal-card-static bg-white p-5">
            <h2 className="font-display text-sm font-extrabold uppercase text-[#111111]">
              Most Reported Issue Categories
            </h2>
            <p className="mb-4 text-xs font-medium text-[#555555]">Volume by maintenance domain</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 8, right: 16, left: -12, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="shortName"
                    tick={{ fontSize: 11, fill: '#111111' }}
                    interval={0}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#111111' }} />
                  <Tooltip />
                  <Bar
                    isAnimationActive={false}
                    dataKey="count"
                    name="Complaints"
                    fill="#FFDE59"
                    stroke="#111111"
                    strokeWidth={2}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="brutal-card-static bg-white p-5">
            <h2 className="font-display text-sm font-extrabold uppercase text-[#111111]">
              Priority Level Distribution
            </h2>
            <p className="mb-4 text-xs font-medium text-[#555555]">
              Breakdown by Priority Engine classification
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    isAnimationActive={false}
                    data={priorityData.filter((d) => d.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    stroke="#111111"
                    strokeWidth={2}
                  >
                    {priorityData
                      .filter((d) => d.value > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Building Hotspots */}
          <div className="brutal-card-static bg-white p-5">
            <h2 className="font-display text-sm font-extrabold uppercase text-[#111111]">
              Buildings with Highest Complaint Volume
            </h2>
            <p className="mb-4 text-xs font-medium text-[#555555]">
              Total vs unresolved issues per building
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={buildingData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="building"
                    width={130}
                    tick={{ fontSize: 11, fill: '#111111' }}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    isAnimationActive={false}
                    dataKey="total"
                    name="Total"
                    fill="#111111"
                    radius={[0, 4, 4, 0]}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey="open"
                    name="Active Open"
                    fill="#FF5757"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 10-Day Trend */}
          <div className="brutal-card-static bg-white p-5">
            <h2 className="font-display text-sm font-extrabold uppercase text-[#111111]">
              Reported vs Resolved Trend (Last 10 Days)
            </h2>
            <p className="mb-4 text-xs font-medium text-[#555555]">
              Daily intake and closure velocity
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrend} margin={{ top: 8, right: 16, left: -12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    dataKey="reported"
                    name="Reported"
                    stroke="#111111"
                    fill="#FFDE59"
                  />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#111111"
                    fill="#7ED957"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Department Performance & Recurring Hotspots */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="brutal-card-static bg-white p-5 lg:col-span-7">
            <h2 className="font-display text-sm font-extrabold uppercase text-[#111111]">
              Department-Wise Distribution &amp; SLA Performance
            </h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={deptWorkload.map((d) => ({
                    name: d.department.replace(' Department', '').replace(' Maintenance', ''),
                    Open: d.open,
                    Resolved: d.resolved,
                  }))}
                  margin={{ top: 8, right: 16, left: -12, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar isAnimationActive={false} dataKey="Open" stackId="a" fill="#FF5757" />
                  <Bar
                    isAnimationActive={false}
                    dataKey="Resolved"
                    stackId="a"
                    fill="#7ED957"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="brutal-card-static bg-white p-5 lg:col-span-5">
            <h2 className="text-sm font-bold text-slate-900">Recurring Infrastructure Problems</h2>
            <p className="mb-3 text-xs text-slate-500">
              Repeated category + building clusters requiring preventive maintenance
            </p>
            {hotspots.length === 0 ? (
              <p className="text-xs text-slate-500">No recurring clusters in filtered range.</p>
            ) : (
              <div className="space-y-2.5">
                {hotspots.map((h) => (
                  <div
                    key={h.key}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{h.location}</p>
                      <p className="text-slate-500">
                        {h.category} · {h.count} complaints ({h.unresolvedCount} open)
                      </p>
                    </div>
                    <PriorityBadge level={h.highestPriority} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
