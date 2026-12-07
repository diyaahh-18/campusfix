import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ChevronRight,
  ShieldCheck,
  Wrench,
  GraduationCap,
  PlusCircle,
} from 'lucide-react';
import { useCampusFix } from '../../context/CampusFixContext';
import { Issue, PriorityLevel } from '../../types/campusfix';
import { formatRelativeTime } from '../../utils/formatters';
import { IosCategoryIcon } from './IosCategoryIcon';

type PriorityFilter = 'All' | PriorityLevel;

export const IosDemoTab: React.FC<{ onSelectIssue: (issue: Issue) => void }> = ({
  onSelectIssue,
}) => {
  const { issues } = useCampusFix();
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues
      .filter((i) => {
        if (priorityFilter !== 'All' && i.priorityLevel !== priorityFilter) return false;
        if (!q) return true;
        return (
          i.title.toLowerCase().includes(q) ||
          i.complaintId.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [issues, search, priorityFilter]);

  return (
    <div className="space-y-5">
      {/* Role Portals Bento */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#8E8E93]">
            Full Workspace Portals
          </h2>
          <Link to="/report" className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF]">
            <PlusCircle className="h-3.5 w-3.5" /> Full Report Form
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <Link
            to="/student"
            className="ios-card ios-pressable flex flex-col items-start p-3.5 hover:border-[#007AFF]/30"
          >
            <div className="rounded-[12px] bg-[#007AFF]/12 p-2 text-[#007AFF]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="mt-2.5 text-xs font-bold text-[#1C1C1E]">Student</span>
            <span className="text-[10px] text-[#8E8E93]">Portal</span>
          </Link>

          <Link
            to="/staff"
            className="ios-card ios-pressable flex flex-col items-start p-3.5 hover:border-[#34C759]/30"
          >
            <div className="rounded-[12px] bg-[#34C759]/15 p-2 text-[#248A3D]">
              <Wrench className="h-4 w-4" />
            </div>
            <span className="mt-2.5 text-xs font-bold text-[#1C1C1E]">Staff</span>
            <span className="text-[10px] text-[#8E8E93]">Work Queue</span>
          </Link>

          <Link
            to="/admin"
            className="ios-card ios-pressable flex flex-col items-start p-3.5 hover:border-[#5856D6]/30"
          >
            <div className="rounded-[12px] bg-[#5856D6]/15 p-2 text-[#5856D6]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="mt-2.5 text-xs font-bold text-[#1C1C1E]">Admin</span>
            <span className="text-[10px] text-[#8E8E93]">Command</span>
          </Link>
        </div>
      </section>

      {/* Search & Filter Pills */}
      <section className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, building, or issue..."
            aria-label="Search campus complaints"
            className="w-full rounded-[16px] border border-black/[0.06] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#1C1C1E] placeholder:text-[#8E8E93] shadow-ios focus:border-[#007AFF] focus:outline-none"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(['All', 'Critical', 'High', 'Medium', 'Low'] as PriorityFilter[]).map((level) => {
            const active = priorityFilter === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setPriorityFilter(level)}
                className={`ios-pressable shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  active
                    ? 'bg-[#007AFF] text-white shadow-xs'
                    : 'border border-black/[0.06] bg-white text-[#1C1C1E]'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </section>

      {/* Grouped iOS Feed */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#8E8E93]">
            Live Complaint Queue ({filtered.length})
          </h2>
          <span className="text-[11px] text-[#8E8E93]">Tap to inspect</span>
        </div>

        <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8E8E93]">
              No complaints match your filter.
            </div>
          ) : (
            filtered.map((issue) => (
              <button
                key={issue.id}
                type="button"
                onClick={() => onSelectIssue(issue)}
                className="ios-pressable flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-[#F9F9FB]"
              >
                <IosCategoryIcon category={issue.category} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[14px] font-semibold text-[#1C1C1E]">
                      {issue.title}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#8E8E93]">
                    {issue.location} · {issue.status} · {formatRelativeTime(issue.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      issue.priorityLevel === 'Critical'
                        ? 'bg-[#FF3B30]/12 text-[#FF3B30]'
                        : issue.priorityLevel === 'High'
                        ? 'bg-[#FF9500]/15 text-[#C93400]'
                        : issue.priorityLevel === 'Medium'
                        ? 'bg-[#FFCC00]/20 text-[#996600]'
                        : 'bg-[#34C759]/15 text-[#248A3D]'
                    }`}
                  >
                    {issue.priorityScore}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#C7C7CC]" aria-hidden="true" />
                </div>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
