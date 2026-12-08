import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Inbox, MapPin, Users } from 'lucide-react';
import { Issue } from '../types/campusfix';
import { formatRelativeTime } from '../utils/formatters';
import { PriorityBadge } from './PriorityBadge';
import { StatusBadge } from './StatusBadge';

interface IssuesTableProps {
  issues: Issue[];
  emptyTitle?: string;
  emptyDescription?: string;
  showReporter?: boolean;
  showDepartment?: boolean;
  actionLabel?: string;
}

export const IssuesTable: React.FC<IssuesTableProps> = ({
  issues,
  emptyTitle = 'No complaints match your filters',
  emptyDescription = 'Try adjusting your search query or clearing active filters.',
  showReporter = true,
  showDepartment = true,
  actionLabel = 'Inspect',
}) => {
  if (issues.length === 0) {
    return (
      <div className="brutal-card-static flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="rounded-full border-2 border-[#111111] bg-[#FFDE59] p-3 text-[#111111]">
          <Inbox className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-3 font-display text-sm font-extrabold uppercase text-[#111111]">
          {emptyTitle}
        </h3>
        <p className="mt-1 max-w-sm text-xs font-medium text-[#333333]">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="brutal-card-static overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y-2 divide-[#111111] text-left">
          <thead className="bg-[#FDFBF7]">
            <tr>
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                Complaint
              </th>
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                Priority
              </th>
              <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                Status
              </th>
              {showDepartment && (
                <th className="hidden px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111111] md:table-cell">
                  Department
                </th>
              )}
              {showReporter && (
                <th className="hidden px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#111111] lg:table-cell">
                  Reporter
                </th>
              )}
              <th className="px-4 py-3 text-right text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111111]/15">
            {issues.map((issue) => (
              <tr key={issue.id} className="transition-colors hover:bg-[#FFDE59]/15">
                <td className="px-4 py-3.5">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-extrabold text-[#111111]">
                        {issue.complaintId}
                      </span>
                      <span className="text-[11px] text-[#333333]">·</span>
                      <span className="text-[11px] font-bold text-[#333333]">{issue.category}</span>
                    </div>
                    <Link
                      to={`/issues/${issue.id}`}
                      className="mt-0.5 line-clamp-1 text-sm font-extrabold text-[#111111] hover:underline"
                    >
                      {issue.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-medium text-[#333333]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {issue.location}
                        {issue.specificArea ? ` (${issue.specificArea})` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />~{issue.peopleAffected}{' '}
                        affected
                      </span>
                      <span>{formatRelativeTime(issue.createdAt)}</span>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <PriorityBadge
                    level={issue.priorityLevel}
                    score={issue.priorityScore}
                    safetyOverride={issue.safetyOverride}
                    showScore
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <StatusBadge status={issue.status} />
                </td>
                {showDepartment && (
                  <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs font-bold text-[#111111] md:table-cell">
                    {issue.assignedDepartment}
                    {issue.assignedStaffName && (
                      <span className="block text-[11px] font-medium text-[#333333]">
                        {issue.assignedStaffName}
                      </span>
                    )}
                  </td>
                )}
                {showReporter && (
                  <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs font-bold text-[#111111] lg:table-cell">
                    {issue.reportedByName}
                    <span className="block text-[11px] font-medium capitalize text-[#333333]">
                      {issue.reportedByRole}
                    </span>
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <Link
                    to={`/issues/${issue.id}`}
                    className="brutal-btn inline-flex items-center gap-1 bg-white px-3 py-1.5 text-xs font-extrabold uppercase text-[#111111]"
                  >
                    {actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
