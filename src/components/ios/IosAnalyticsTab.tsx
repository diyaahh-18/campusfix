import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ArrowUpRight, Flame, CheckCircle2 } from 'lucide-react';
import { useCampusFix } from '../../context/CampusFixContext';
import {
  computeCategoryDistribution,
  computeDashboardMetrics,
  computePriorityDistribution,
  computeRecurringHotspots,
} from '../../engine/analyticsEngine';
import { formatDurationHours } from '../../utils/formatters';

export const IosAnalyticsTab: React.FC = () => {
  const { issues } = useCampusFix();

  const metrics = useMemo(() => computeDashboardMetrics(issues), [issues]);
  const categories = useMemo(() => computeCategoryDistribution(issues), [issues]);
  const priorities = useMemo(() => computePriorityDistribution(issues), [issues]);
  const hotspots = useMemo(() => computeRecurringHotspots(issues), [issues]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-[18px] font-bold tracking-tight text-[#1C1C1E]">
            Campus Intelligence
          </h2>
          <p className="text-xs text-[#8E8E93]">Calculated live from {metrics.total} complaints</p>
        </div>
        <Link
          to="/analytics"
          className="ios-pressable inline-flex items-center gap-1 rounded-full bg-[#007AFF]/12 px-3 py-1.5 text-xs font-semibold text-[#007AFF]"
        >
          Full View <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Bento KPI Pair */}
      <div className="grid grid-cols-2 gap-3">
        <div className="ios-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8E8E93]">
            <CheckCircle2 className="h-4 w-4 text-[#34C759]" />
            Resolution Rate
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#1C1C1E]">
            {metrics.resolutionRate}%
          </p>
          <p className="mt-0.5 text-[11px] text-[#8E8E93]">
            Avg turnaround {formatDurationHours(metrics.avgResolutionHours)}
          </p>
        </div>

        <div className="ios-card p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8E8E93]">
            <Flame className="h-4 w-4 text-[#FF3B30]" />
            Urgent Active
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#FF3B30]">
            {metrics.critical + metrics.highPriority}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8E8E93]">
            {metrics.critical} Critical · {metrics.highPriority} High
          </p>
        </div>
      </div>

      {/* Category Volume Chart */}
      <div className="ios-card p-4">
        <h3 className="text-sm font-bold text-[#1C1C1E]">Complaints by Category</h3>
        <p className="mb-3 text-[11px] text-[#8E8E93]">Distribution across campus departments</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categories} margin={{ top: 4, right: 8, left: -20, bottom: 8 }}>
              <XAxis dataKey="shortName" tick={{ fontSize: 10, fill: '#8E8E93' }} interval={0} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#8E8E93' }} />
              <Tooltip />
              <Bar dataKey="count" name="Issues" fill="#007AFF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Priority Donut */}
      <div className="ios-card p-4">
        <h3 className="text-sm font-bold text-[#1C1C1E]">Priority Breakdown</h3>
        <div className="mt-2 flex items-center gap-4">
          <div className="h-36 w-36 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorities.filter((p) => p.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={36}
                  outerRadius={58}
                  paddingAngle={3}
                >
                  {priorities
                    .filter((p) => p.value > 0)
                    .map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2">
            {priorities.map((p) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-[#1C1C1E]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  {p.name}
                </span>
                <span className="font-bold text-[#1C1C1E]">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recurring Hotspots */}
      <div className="ios-card p-4">
        <h3 className="text-sm font-bold text-[#1C1C1E]">Recurring Building Hotspots</h3>
        <p className="mb-3 text-[11px] text-[#8E8E93]">
          Repeated issues flagged for preventive maintenance
        </p>
        {hotspots.length === 0 ? (
          <p className="text-xs text-[#8E8E93]">No recurring clusters detected.</p>
        ) : (
          <div className="divide-y divide-black/[0.06]">
            {hotspots.slice(0, 4).map((spot) => (
              <div key={spot.key} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-[#1C1C1E]">{spot.location}</p>
                  <p className="text-[11px] text-[#8E8E93]">
                    {spot.category} · {spot.count} reports
                  </p>
                </div>
                <span className="rounded-full bg-[#FF9500]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#C93400]">
                  {spot.unresolvedCount} open
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
