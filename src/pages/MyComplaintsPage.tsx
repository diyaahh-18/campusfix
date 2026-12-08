import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { DEFAULT_FILTERS, IssueFiltersBar } from '../components/IssueFiltersBar';
import { IssuesTable } from '../components/IssuesTable';
import { DEMO_USERS } from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { filterIssues } from '../engine/analyticsEngine';
import { IssueFilters } from '../types/campusfix';

export const MyComplaintsPage: React.FC = () => {
  const { currentUser, issues } = useCampusFix();
  const activeUser = currentUser ?? DEMO_USERS[0];
  const [filters, setFilters] = useState<IssueFilters>(DEFAULT_FILTERS);

  const myIssues = useMemo(
    () => issues.filter((i) => i.reportedById === activeUser.id),
    [issues, activeUser.id]
  );

  const filtered = useMemo(() => filterIssues(myIssues, filters), [myIssues, filters]);

  return (
    <AppLayout
      title="My Complaints"
      subtitle={`Showing ${filtered.length} of ${myIssues.length} issues reported by ${activeUser.name}`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-[#222222]">
            Track status transitions, priority explanations, and staff resolution notes.
          </p>
          <Link
            to="/report"
            className="brutal-btn inline-flex items-center gap-1.5 bg-[#FF5757] px-3.5 py-2 text-xs font-extrabold uppercase text-white"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            New Complaint
          </Link>
        </div>

        <IssueFiltersBar filters={filters} onChange={setFilters} />

        <IssuesTable
          issues={filtered}
          showReporter={false}
          emptyTitle="No matching complaints"
          emptyDescription="You have no complaints matching the selected filters."
        />
      </div>
    </AppLayout>
  );
};
