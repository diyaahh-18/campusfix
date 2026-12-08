import React from 'react';
import { AlertTriangle, CheckCircle2, Circle, RotateCcw, XCircle } from 'lucide-react';
import { LIFECYCLE_STEPS } from '../constants/campus';
import { IssueStatus, IssueUpdate } from '../types/campusfix';
import { formatDateTime } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface IssueTimelineProps {
  currentStatus: IssueStatus;
  updates: IssueUpdate[];
}

export const IssueTimeline: React.FC<IssueTimelineProps> = ({ currentStatus, updates }) => {
  const isRejected = currentStatus === 'Rejected';
  const isReopened = currentStatus === 'Reopened';

  const activeStepIndex = isRejected
    ? -1
    : isReopened
    ? 1
    : LIFECYCLE_STEPS.indexOf(currentStatus);

  return (
    <div className="space-y-6">
      <div className="brutal-card-static bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] pb-3">
          <h3 className="font-display text-sm font-extrabold uppercase text-[#111111]">
            Resolution Lifecycle
          </h3>
          <StatusBadge status={currentStatus} />
        </div>

        {isRejected ? (
          <div className="flex items-center gap-3 rounded-lg border-2 border-[#111111] bg-[#FF5757] p-3.5 text-sm font-bold text-white">
            <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              This complaint was marked as <strong>Rejected</strong>. Review the audit notes below
              for administrator remarks.
            </span>
          </div>
        ) : (
          <>
            {isReopened && (
              <div className="mb-4 flex items-center gap-2.5 rounded-lg border-2 border-[#111111] bg-[#FFDE59] p-3 text-xs font-bold text-[#111111]">
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  This issue was <strong>Reopened</strong> after resolution and returned to active
                  review.
                </span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {LIFECYCLE_STEPS.map((step, index) => {
                const isCompleted = activeStepIndex > index || currentStatus === 'Resolved';
                const isCurrent = activeStepIndex === index && currentStatus !== 'Resolved';
                return (
                  <div
                    key={step}
                    className={`flex flex-col rounded-lg border-2 border-[#111111] p-3 ${
                      isCompleted
                        ? 'bg-[#7ED957]'
                        : isCurrent
                        ? 'bg-[#FFDE59]'
                        : 'bg-[#FDFBF7]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                      ) : isCurrent ? (
                        <AlertTriangle className="h-4 w-4 text-[#111111]" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#333333]" aria-hidden="true" />
                      )}
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#111111]">
                        Step {index + 1}
                      </span>
                    </div>
                    <span className="mt-1.5 text-xs font-extrabold text-[#111111]">{step}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="brutal-card-static bg-white p-5">
        <h3 className="font-display mb-4 text-sm font-extrabold uppercase text-[#111111]">
          Status &amp; Activity History ({updates.length})
        </h3>
        {updates.length === 0 ? (
          <p className="text-sm font-medium text-[#333333]">No updates recorded yet.</p>
        ) : (
          <ol className="relative space-y-5 border-l-2 border-[#111111] pl-5">
            {updates.map((upd) => (
              <li key={upd.id} className="relative">
                <span className="absolute -left-[27px] top-1 flex h-3 w-3 rounded-full border-2 border-[#111111] bg-[#FFDE59]" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={upd.newStatus} />
                    <span className="text-xs font-extrabold text-[#111111]">
                      {upd.updatedByName}
                    </span>
                    <span className="rounded border border-[#111111] bg-[#FDFBF7] px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-[#111111]">
                      {upd.updatedByRole}
                    </span>
                  </div>
                  <time className="text-xs font-medium text-[#333333]">
                    {formatDateTime(upd.createdAt)}
                  </time>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#222222]">{upd.updateNote}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
};
