import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  User as UserIcon,
  Users,
  Wrench,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { IssueTimeline } from '../components/IssueTimeline';
import { PriorityBadge } from '../components/PriorityBadge';
import { PriorityBreakdownCard } from '../components/PriorityBreakdownCard';
import { StatusBadge } from '../components/StatusBadge';
import { IssueActionPanels } from '../components/issue/IssueActionPanels';
import { useCampusFix } from '../context/CampusFixContext';
import { formatDateTime } from '../utils/formatters';

export const IssueDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    currentUser,
    issues,
    updates,
    updateIssueStatus,
    assignIssue,
    overridePriority,
  } = useCampusFix();

  const issue = issues.find((i) => i.id === id);
  const issueUpdates = useMemo(
    () =>
      updates
        .filter((u) => u.issueId === id)
        .slice()
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [updates, id]
  );

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  if (!issue) {
    return (
      <AppLayout title="Complaint Not Found">
        <div className="brutal-card-static bg-white p-8 text-center">
          <h2 className="font-display text-lg font-extrabold uppercase text-[#111111]">
            Complaint record not found
          </h2>
          <p className="mt-1 text-sm text-[#444444]">
            The requested issue ID does not exist or demo data was reset.
          </p>
          <Link
            to="/"
            className="brutal-btn mt-4 inline-flex items-center gap-1.5 bg-[#FFDE59] px-4 py-2 text-xs font-extrabold uppercase text-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return Home
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={issue.complaintId} subtitle={`${issue.category} · ${issue.location}`}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={
              currentUser?.role === 'admin'
                ? '/admin'
                : currentUser?.role === 'staff'
                ? '/staff'
                : '/my-complaints'
            }
            className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-extrabold uppercase text-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Queue
          </Link>
          <div className="flex items-center gap-2">
            <PriorityBadge
              level={issue.priorityLevel}
              score={issue.priorityScore}
              safetyOverride={issue.safetyOverride}
              showScore
            />
            <StatusBadge status={issue.status} />
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`brutal-card-static px-4 py-3 text-sm font-bold ${
              feedback.type === 'success' ? 'bg-[#7ED957] text-[#111111]' : 'bg-[#FF5757] text-white'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="brutal-card-static bg-white p-6">
              <h2 className="font-display text-xl font-extrabold text-[#111111]">{issue.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#333333]">{issue.description}</p>

              {issue.attachment && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#444444]">
                    Attached Photo Evidence
                  </p>
                  <img
                    src={issue.attachment.fileUrl}
                    alt={`Evidence photo for ${issue.title}`}
                    className="max-h-72 rounded-xl border-2 border-[#111111] object-contain"
                  />
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-3 border-t-2 border-[#111111]/15 pt-4 text-xs text-[#333333] sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  <span>
                    <strong>Location:</strong> {issue.location}
                    {issue.specificArea ? ` (${issue.specificArea})` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  <span>
                    <strong>Department:</strong> {issue.assignedDepartment}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <UserIcon className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  <span>
                    <strong>Reported By:</strong> {issue.reportedByName} ({issue.reportedByRole})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  <span>
                    <strong>People Affected:</strong> ~{issue.peopleAffected} ·{' '}
                    <strong>Impact:</strong> {issue.operationalImpact}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  <span>
                    <strong>Created:</strong> {formatDateTime(issue.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                  <span>
                    <strong>Assigned Staff:</strong> {issue.assignedStaffName ?? 'Pending assignment'}
                  </span>
                </div>
              </div>
            </div>

            <IssueTimeline currentStatus={issue.status} updates={issueUpdates} />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <PriorityBreakdownCard
              score={issue.priorityScore}
              level={issue.priorityLevel}
              safetyOverride={issue.safetyOverride}
              factors={issue.priorityFactors}
              explanation={issue.priorityExplanation}
              recommendedDepartment={issue.recommendedDepartment}
              suggestedResponseSla={issue.suggestedResponseSla}
            />

            <IssueActionPanels
              issue={issue}
              currentUser={currentUser}
              onUpdateStatus={updateIssueStatus}
              onAssignIssue={assignIssue}
              onOverridePriority={overridePriority}
              onFeedback={setFeedback}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
