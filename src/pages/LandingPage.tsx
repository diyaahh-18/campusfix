import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Compass,
  BarChart3,
  User as UserIcon,
  ShieldAlert,
  CheckCircle2,
  ChevronRight,
  Zap,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { IosAnalyticsTab } from '../components/ios/IosAnalyticsTab';
import { IosCategoryIcon } from '../components/ios/IosCategoryIcon';
import { IosDemoTab } from '../components/ios/IosDemoTab';
import { IosIssueSheetModal } from '../components/ios/IosIssueSheetModal';
import { IosProfileTab } from '../components/ios/IosProfileTab';
import { IosWorkspaceCard } from '../components/ios/IosWorkspaceCard';
import { useCampusFix } from '../context/CampusFixContext';
import { computeDashboardMetrics } from '../engine/analyticsEngine';
import { Issue } from '../types/campusfix';
import { formatDurationHours, formatRelativeTime } from '../utils/formatters';

type TabKey = 'home' | 'demo' | 'analytics' | 'profile';

export const LandingPage: React.FC = () => {
  const { currentUser, issues } = useCampusFix();
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  const metrics = useMemo(() => computeDashboardMetrics(issues), [issues]);

  const recentIssues = useMemo(
    () =>
      issues
        .slice()
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [issues]
  );

  const tabs: Array<{
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'demo', label: 'Demo', icon: Compass },
    { key: 'analytics', label: 'Analytics', icon: BarChart3 },
    { key: 'profile', label: 'Profile', icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-[#E5E5EA] sm:py-6">
      {/* Centered Native Mobile App Frame (max-width 480px on desktop, full-bleed on mobile) */}
      <div className="relative mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-[#F2F2F7] sm:min-h-[844px] sm:rounded-[40px] sm:border sm:border-black/[0.08] sm:shadow-[0_24px_60px_rgba(0,0,0,0.12)] sm:overflow-hidden">
        {/* 1. Sticky Frosted-Glass Top Navigation Bar */}
        <header className="ios-glass sticky top-0 z-30 border-b border-black/[0.06] px-5 pb-3.5 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#248A3D]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#34C759]" />
                  Live · {metrics.pending} Active
                </span>
                <span className="text-[11px] font-medium text-[#8E8E93]">
                  CampusOps
                </span>
              </div>
              <h1 className="mt-1 text-[32px] font-bold leading-tight tracking-[-0.03em] text-[#1C1C1E]">
                CampusFix
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Open profile and role switcher"
              className="ios-pressable flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] text-sm font-bold text-white shadow-sm ring-2 ring-white"
            >
              {currentUser ? currentUser.name.charAt(0) : <UserIcon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 space-y-5 px-4 pb-28 pt-4">
          {activeTab === 'home' && (
            <>
              {/* 2. Hero / Quick-Action 2-Column Bento Grid */}
              <section aria-label="Campus summary metrics" className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('demo')}
                  className="ios-card ios-pressable flex flex-col justify-between p-4 text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#FF3B30]/12 text-[#FF3B30]">
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-[#FF3B30]/12 px-2 py-0.5 text-[10px] font-bold text-[#FF3B30]">
                      URGENT
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="text-2xl font-bold tracking-tight text-[#1C1C1E]">
                      {metrics.critical + metrics.highPriority}
                    </p>
                    <p className="text-xs font-medium text-[#8E8E93]">
                      Critical &amp; High Active
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className="ios-card ios-pressable flex flex-col justify-between p-4 text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#34C759]/15 text-[#248A3D]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-[#34C759]/15 px-2 py-0.5 text-[10px] font-bold text-[#248A3D]">
                      {metrics.resolutionRate}% SLA
                    </span>
                  </div>
                  <div className="mt-3">
                    <p className="text-2xl font-bold tracking-tight text-[#1C1C1E]">
                      {formatDurationHours(metrics.avgResolutionHours)}
                    </p>
                    <p className="text-xs font-medium text-[#8E8E93]">
                      Avg Resolution ({metrics.resolved} fixed)
                    </p>
                  </div>
                </button>

                <Link
                  to="/admin"
                  className="ios-card ios-pressable flex items-center gap-3 p-3.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#007AFF]/12 text-[#007AFF]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#1C1C1E]">Admin Console</p>
                    <p className="truncate text-[11px] text-[#8E8E93]">Full desktop ops</p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#C7C7CC]" />
                </Link>

                <Link
                  to="/staff"
                  className="ios-card ios-pressable flex items-center gap-3 p-3.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#5856D6]/12 text-[#5856D6]">
                    <Zap className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#1C1C1E]">Staff Queue</p>
                    <p className="truncate text-[11px] text-[#8E8E93]">Dept dispatch</p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#C7C7CC]" />
                </Link>
              </section>

              {/* 3. Interactive Core Workspace Card */}
              <IosWorkspaceCard />

              {/* 4. Recent Activity / Grouped iOS Feed List */}
              <section aria-label="Recent campus activity" className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#8E8E93]">
                    Recent Activity
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('demo')}
                    className="text-xs font-semibold text-[#007AFF] hover:underline"
                  >
                    See All ({issues.length})
                  </button>
                </div>

                <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
                  {recentIssues.map((issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => setSelectedIssue(issue)}
                      className="ios-pressable flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F9F9FB]"
                    >
                      <IosCategoryIcon category={issue.category} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold text-[#1C1C1E]">
                          {issue.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#8E8E93]">
                          {issue.location} · {issue.assignedDepartment.replace(' Department', '')} ·{' '}
                          {formatRelativeTime(issue.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            issue.priorityLevel === 'Critical'
                              ? 'bg-[#FF3B30]/12 text-[#FF3B30]'
                              : issue.priorityLevel === 'High'
                              ? 'bg-[#FF9500]/15 text-[#C93400]'
                              : issue.priorityLevel === 'Medium'
                              ? 'bg-[#FFCC00]/20 text-[#996600]'
                              : 'bg-[#34C759]/15 text-[#248A3D]'
                          }`}
                        >
                          {issue.priorityLevel}
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#C7C7CC]" aria-hidden="true" />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'demo' && <IosDemoTab onSelectIssue={setSelectedIssue} />}
          {activeTab === 'analytics' && <IosAnalyticsTab />}
          {activeTab === 'profile' && <IosProfileTab />}
        </main>

        {/* 5. Floating Pill-Shaped Frosted Glass Bottom Tab Bar */}
        <nav
          aria-label="Bottom tab navigation"
          className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-[448px] -translate-x-1/2 sm:absolute sm:bottom-5"
        >
          <div className="ios-glass-card pointer-events-auto grid grid-cols-4 rounded-full border border-black/[0.08] p-1.5 shadow-ios-float">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`ios-pressable flex flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#007AFF]/12 text-[#007AFF]'
                      : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Frosted-Glass Issue Detail Modal Sheet */}
        <IosIssueSheetModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
      </div>
    </div>
  );
};
