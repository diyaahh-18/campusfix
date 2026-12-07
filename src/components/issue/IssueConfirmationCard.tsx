import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Issue } from '../../types/campusfix';
import { PriorityBadge } from '../PriorityBadge';
import { PriorityBreakdownCard } from '../PriorityBreakdownCard';

interface IssueConfirmationCardProps {
  issue: Issue;
  onReportAnother: () => void;
}

export const IssueConfirmationCard: React.FC<IssueConfirmationCardProps> = ({
  issue,
  onReportAnother,
}) => {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="brutal-card-static bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#111111] pb-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl border-2 border-[#111111] bg-[#7ED957] p-2.5 text-[#111111]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <span className="font-mono text-xs font-extrabold text-[#111111]">
                {issue.complaintId}
              </span>
              <h2 className="font-display mt-0.5 text-xl font-extrabold text-[#111111]">
                {issue.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-[#444444]">
                Reported in {issue.location}
                {issue.specificArea ? ` (${issue.specificArea})` : ''} · Assigned to{' '}
                <strong>{issue.assignedDepartment}</strong>
              </p>
            </div>
          </div>
          <PriorityBadge
            level={issue.priorityLevel}
            score={issue.priorityScore}
            safetyOverride={issue.safetyOverride}
            showScore
          />
        </div>

        <div className="mt-5">
          <PriorityBreakdownCard
            score={issue.priorityScore}
            level={issue.priorityLevel}
            safetyOverride={issue.safetyOverride}
            factors={issue.priorityFactors}
            explanation={issue.priorityExplanation}
            recommendedDepartment={issue.recommendedDepartment}
            suggestedResponseSla={issue.suggestedResponseSla}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReportAnother}
            className="brutal-btn bg-white px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
          >
            Report Another Issue
          </button>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/my-complaints"
              className="brutal-btn bg-[#FFDE59] px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
            >
              View My Complaints
            </Link>
            <Link
              to={`/issues/${issue.id}`}
              className="brutal-btn bg-[#FF5757] px-4 py-2 text-xs font-extrabold uppercase text-white"
            >
              Track Complaint Status →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
