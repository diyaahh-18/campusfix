import { DEPARTMENTS } from '../constants/campus';
import { DepartmentName, Issue, IssueFilters, PriorityLevel } from '../types/campusfix';

export interface DashboardMetrics {
  total: number;
  pending: number;
  critical: number;
  highPriority: number;
  resolved: number;
  avgResolutionHours: number | null;
  resolutionRate: number;
}

export interface DepartmentWorkloadRow {
  department: DepartmentName;
  total: number;
  open: number;
  resolved: number;
  criticalOrHigh: number;
  avgResolutionHours: number | null;
  slaTargetHours: number;
}

export interface RecurringHotspot {
  key: string;
  location: string;
  category: string;
  count: number;
  unresolvedCount: number;
  highestPriority: PriorityLevel;
}

const PRIORITY_RANK: Record<PriorityLevel, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export function filterIssues(issues: Issue[], filters: IssueFilters): Issue[] {
  const query = filters.search.trim().toLowerCase();
  const now = Date.now();

  return issues.filter((issue) => {
    if (filters.status !== 'All' && issue.status !== filters.status) return false;
    if (filters.priority !== 'All' && issue.priorityLevel !== filters.priority) return false;
    if (filters.category !== 'All' && issue.category !== filters.category) return false;
    if (filters.department !== 'All' && issue.assignedDepartment !== filters.department) {
      return false;
    }
    if (filters.location !== 'All' && issue.location !== filters.location) return false;

    if (filters.dateRange !== 'all') {
      const createdMs = new Date(issue.createdAt).getTime();
      const windowHours =
        filters.dateRange === '24h' ? 24 : filters.dateRange === '7d' ? 24 * 7 : 24 * 30;
      if (now - createdMs > windowHours * 3600 * 1000) return false;
    }

    if (query) {
      const searchable = [
        issue.complaintId,
        issue.title,
        issue.description,
        issue.location,
        issue.specificArea ?? '',
        issue.category,
        issue.assignedDepartment,
        issue.reportedByName,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });
}

export function computeDashboardMetrics(issues: Issue[]): DashboardMetrics {
  const total = issues.length;
  const resolvedIssues = issues.filter((i) => i.status === 'Resolved');
  const pendingIssues = issues.filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Rejected'
  );
  const critical = pendingIssues.filter((i) => i.priorityLevel === 'Critical').length;
  const highPriority = pendingIssues.filter((i) => i.priorityLevel === 'High').length;

  const durationsHours = resolvedIssues
    .map((issue) => {
      if (!issue.resolvedAt) return null;
      const diff = new Date(issue.resolvedAt).getTime() - new Date(issue.createdAt).getTime();
      return diff >= 0 ? diff / 3600000 : null;
    })
    .filter((v): v is number => v !== null);

  const avgResolutionHours =
    durationsHours.length > 0
      ? durationsHours.reduce((sum, h) => sum + h, 0) / durationsHours.length
      : null;

  const resolutionRate = total > 0 ? Math.round((resolvedIssues.length / total) * 100) : 0;

  return {
    total,
    pending: pendingIssues.length,
    critical,
    highPriority,
    resolved: resolvedIssues.length,
    avgResolutionHours,
    resolutionRate,
  };
}

export function computeDepartmentWorkload(issues: Issue[]): DepartmentWorkloadRow[] {
  return DEPARTMENTS.map((dept) => {
    const deptIssues = issues.filter((i) => i.assignedDepartment === dept.name);
    const resolved = deptIssues.filter((i) => i.status === 'Resolved');
    const open = deptIssues.filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected');
    const criticalOrHigh = open.filter(
      (i) => i.priorityLevel === 'Critical' || i.priorityLevel === 'High'
    ).length;

    const durations = resolved
      .map((i) =>
        i.resolvedAt
          ? (new Date(i.resolvedAt).getTime() - new Date(i.createdAt).getTime()) / 3600000
          : null
      )
      .filter((v): v is number => v !== null && v >= 0);

    const avgResolutionHours =
      durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : null;

    return {
      department: dept.name,
      total: deptIssues.length,
      open: open.length,
      resolved: resolved.length,
      criticalOrHigh,
      avgResolutionHours,
      slaTargetHours: dept.slaTargetHours,
    };
  }).sort((a, b) => b.open - a.open || b.total - a.total);
}

export function computeCategoryDistribution(issues: Issue[]) {
  const counts = new Map<string, number>();
  issues.forEach((issue) => {
    counts.set(issue.category, (counts.get(issue.category) ?? 0) + 1);
  });
  return Array.from(counts.entries())
    .map(([category, count]) => ({
      category,
      shortName: category.split(' ')[0],
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export function computeBuildingDistribution(issues: Issue[]) {
  const counts = new Map<string, { total: number; open: number }>();
  issues.forEach((issue) => {
    const prev = counts.get(issue.location) ?? { total: 0, open: 0 };
    const isOpen = issue.status !== 'Resolved' && issue.status !== 'Rejected';
    counts.set(issue.location, {
      total: prev.total + 1,
      open: prev.open + (isOpen ? 1 : 0),
    });
  });
  return Array.from(counts.entries())
    .map(([building, data]) => ({
      building,
      total: data.total,
      open: data.open,
    }))
    .sort((a, b) => b.total - a.total);
}

export function computePriorityDistribution(issues: Issue[]) {
  const order: PriorityLevel[] = ['Critical', 'High', 'Medium', 'Low'];
  const colors: Record<PriorityLevel, string> = {
    Critical: '#dc2626',
    High: '#ea580c',
    Medium: '#d97706',
    Low: '#059669',
  };
  return order.map((level) => ({
    name: level,
    value: issues.filter((i) => i.priorityLevel === level).length,
    color: colors[level],
  }));
}

export function computeDailyTrend(issues: Issue[], days = 10) {
  const buckets = new Map<string, { date: string; reported: number; resolved: number }>();
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    buckets.set(key, { date: label, reported: 0, resolved: 0 });
  }

  issues.forEach((issue) => {
    const cKey = issue.createdAt.slice(0, 10);
    const createdBucket = buckets.get(cKey);
    if (createdBucket) createdBucket.reported += 1;

    if (issue.resolvedAt) {
      const rKey = issue.resolvedAt.slice(0, 10);
      const resolvedBucket = buckets.get(rKey);
      if (resolvedBucket) resolvedBucket.resolved += 1;
    }
  });

  return Array.from(buckets.values());
}

export function computeRecurringHotspots(issues: Issue[]): RecurringHotspot[] {
  const map = new Map<string, RecurringHotspot>();

  issues.forEach((issue) => {
    const key = `${issue.location}::${issue.category}`;
    const isUnresolved = issue.status !== 'Resolved' && issue.status !== 'Rejected';
    const existing = map.get(key);

    if (!existing) {
      map.set(key, {
        key,
        location: issue.location,
        category: issue.category,
        count: 1,
        unresolvedCount: isUnresolved ? 1 : 0,
        highestPriority: issue.priorityLevel,
      });
    } else {
      existing.count += 1;
      if (isUnresolved) existing.unresolvedCount += 1;
      if (PRIORITY_RANK[issue.priorityLevel] > PRIORITY_RANK[existing.highestPriority]) {
        existing.highestPriority = issue.priorityLevel;
      }
    }
  });

  return Array.from(map.values())
    .filter((h) => h.count >= 2 || h.unresolvedCount >= 2)
    .sort((a, b) => b.count - a.count || b.unresolvedCount - a.unresolvedCount);
}
