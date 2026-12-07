import React, { useEffect, useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import {
  ALL_PRIORITY_LEVELS,
  ALL_STATUSES,
  CAMPUS_BUILDINGS,
  DEPARTMENTS,
  ISSUE_CATEGORIES,
} from '../constants/campus';
import { useDebounce } from '../hooks/useDebounce';
import { IssueFilters } from '../types/campusfix';

interface IssueFiltersBarProps {
  filters: IssueFilters;
  onChange: (next: IssueFilters) => void;
  hideDepartmentFilter?: boolean;
}

export const DEFAULT_FILTERS: IssueFilters = {
  search: '',
  status: 'All',
  priority: 'All',
  category: 'All',
  department: 'All',
  location: 'All',
  dateRange: 'all',
};

export const IssueFiltersBar: React.FC<IssueFiltersBarProps> = ({
  filters,
  onChange,
  hideDepartmentFilter = false,
}) => {
  const [searchText, setSearchText] = useState(filters.search);
  const debouncedSearch = useDebounce(searchText, 180);

  useEffect(() => {
    setSearchText(filters.search);
  }, [filters.search]);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onChange({ ...filters, search: debouncedSearch });
    }
  }, [debouncedSearch, filters, onChange]);

  const hasActiveFilters =
    searchText !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.category !== 'All' ||
    filters.department !== 'All' ||
    filters.location !== 'All' ||
    filters.dateRange !== 'all';

  return (
    <div className="brutal-card-static bg-white p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <label htmlFor="issue-search" className="sr-only">
            Search complaints
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444444]"
            aria-hidden="true"
          />
          <input
            id="issue-search"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search ID, title, building, reporter..."
            className="brutal-input w-full py-2 pl-9 pr-3 text-sm text-[#111111]"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-status" className="sr-only">
            Status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) =>
              onChange({ ...filters, status: e.target.value as IssueFilters['status'] })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="All">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-priority" className="sr-only">
            Priority
          </label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={(e) =>
              onChange({ ...filters, priority: e.target.value as IssueFilters['priority'] })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="All">All Priorities</option>
            {ALL_PRIORITY_LEVELS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-category" className="sr-only">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) =>
              onChange({ ...filters, category: e.target.value as IssueFilters['category'] })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="All">All Categories</option>
            {ISSUE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="filter-date" className="sr-only">
            Date range
          </label>
          <select
            id="filter-date"
            value={filters.dateRange}
            onChange={(e) =>
              onChange({ ...filters, dateRange: e.target.value as IssueFilters['dateRange'] })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Dates</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {!hideDepartmentFilter && (
            <div>
              <label htmlFor="filter-department" className="sr-only">
                Department
              </label>
              <select
                id="filter-department"
                value={filters.department}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    department: e.target.value as IssueFilters['department'],
                  })
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="filter-building" className="sr-only">
              Building
            </label>
            <select
              id="filter-building"
              value={filters.location}
              onChange={(e) => onChange({ ...filters, location: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Buildings</option>
              {CAMPUS_BUILDINGS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Filters
          </button>
        )}
      </div>
    </div>
  );
};
