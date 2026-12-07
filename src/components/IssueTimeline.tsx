import React from 'react';
import { CheckCircle2, Circle, AlertTriangle, XCircle, RotateCcw } from 'lucide-react';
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
      {/* Visual Lifecycle Stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">Resolution Lifecycle</h3>
          <StatusBadge status={currentStatus} />
        </div>

        {isRejected ? (
          <div className="flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
            <XCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <span>
              This complaint was marked as <strong>Rejected</strong>. Review the audit notes below
              for administrator remarks.
            </span>
          </div>
        ) : (
          <>
            {isReopened && (
              <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <RotateCcw className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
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
                    className={`flex flex-col rounded-lg border p-3 ${
                      isCompleted
                        ? 'border-emerald-200 bg-emerald-50/70'
                        : isCurrent
                        ? 'border-indigo-300 bg-indigo-50/70 ring-1 ring-indigo-500/20'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : isCurrent ? (
                        <AlertTriangle className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-300" aria-hidden="true" />
                      )}
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Step {index + 1}
                      </span>
                    </div>
                    <span
                      className={`mt-1.5 text-xs font-semibold ${
                        isCompleted
                          ? 'text-emerald-800'
                          : isCurrent
                          ? 'text-indigo-900'
                          : 'text-slate-500'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Chronological Audit Trail */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-900">
          Status &amp; Activity History ({updates.length})
        </h3>
        {updates.length === 0 ? (
          <p className="text-sm text-slate-500">No updates recorded yet.</p>
        ) : (
          <ol className="relative space-y-5 border-l border-slate-200 pl-5">
            {updates.map((upd) => (
              <li key={upd.id} className="relative">
                <span className="absolute -left-[25px] top-1 flex h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-600 ring-2 ring-indigo-100" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={upd.newStatus} />
                    <span className="text-xs font-medium text-slate-800">{upd.updatedByName}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                      {upd.updatedByRole}
                    </span>
                  </div>
                  <time className="text-xs text-slate-400">{formatDateTime(upd.createdAt)}</time>
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{upd.updateNote}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
};
